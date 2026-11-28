"""Authenticated review and publication API for remodeling cost catalogs."""

import base64
import binascii

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.admin_auth import require_admin_session
from app.costs.importer import CatalogUploadError, parse_catalog_upload
from app.costs.schema import CostCatalog
from app.costs.source_files import StoredCostSourceFile, store_source_file
from app.costs.store import (
    CostCatalogConflict,
    catalog_history,
    load_active_catalog,
    load_catalog_draft,
    publish_catalog_draft,
    save_catalog_draft,
)
from app.db import get_db
from app.config import get_settings


router = APIRouter(
    prefix="/api/admin/costs",
    tags=["admin costs"],
    dependencies=[Depends(require_admin_session)],
)


class DraftUpdate(BaseModel):
    revision: int = Field(ge=1)
    catalog: CostCatalog


class PublishRequest(BaseModel):
    revision: int = Field(ge=1)
    acknowledgedLargeChanges: list[str] = Field(default_factory=list, max_length=200)


class CatalogUpload(BaseModel):
    version: str = Field(default="cost-catalog-v1", min_length=1, max_length=80)
    reviewedAt: str = Field(default="2026-11-28", min_length=1, max_length=40)
    catalogCsv: str = Field(max_length=2_000_000)
    regionsCsv: str = Field(max_length=2_000_000)
    sourcesJson: str = Field(max_length=2_000_000)


class SourceUpload(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    contentType: str = Field(min_length=1, max_length=120)
    dataBase64: str = Field(min_length=1, max_length=14_000_000)


def _changed_ranges(active: CostCatalog, proposed: CostCatalog):
    def materially_changed(before, after):
        if before == after:
            return False
        if before is None or after is None:
            return True
        if before == 0:
            return after != 0
        return abs(after - before) / abs(before) > 0.25

    current = {item.id: item for item in active.items}
    changed = []
    large = []
    for item in proposed.items:
        prior = current.get(item.id)
        price_fields = ("material", "laborHours", "fixedCosts", "fallbackInstalled")
        before_payload = {field: getattr(prior, field).model_dump() if prior and getattr(prior, field) else None for field in price_fields}
        after_payload = {field: getattr(item, field).model_dump() if getattr(item, field) else None for field in price_fields}
        before_payload.update({"minimumCharge": prior.minimumCharge if prior else None, "contingencyLow": prior.contingencyLow if prior else None, "contingencyHigh": prior.contingencyHigh if prior else None})
        after_payload.update({"minimumCharge": item.minimumCharge, "contingencyLow": item.contingencyLow, "contingencyHigh": item.contingencyHigh})
        before = prior.fallbackInstalled.typical if prior and prior.fallbackInstalled else None
        after = item.fallbackInstalled.typical if item.fallbackInstalled else None
        if before_payload != after_payload:
            changed.append({"id": item.id, "before": before, "after": after})
            pairs = []
            for field in price_fields:
                old_band, new_band = getattr(prior, field) if prior else None, getattr(item, field)
                if old_band and new_band:
                    pairs.extend(zip((old_band.low, old_band.typical, old_band.high), (new_band.low, new_band.typical, new_band.high)))
                elif old_band is not new_band:
                    pairs.append((None if old_band is None else old_band.typical, None if new_band is None else new_band.typical))
            pairs.extend([(prior.minimumCharge, item.minimumCharge), (prior.contingencyLow, item.contingencyLow), (prior.contingencyHigh, item.contingencyHigh)] if prior else [])
            if any(materially_changed(old, new) for old, new in pairs):
                large.append(item.id)
    proposed_item_ids = {item.id for item in proposed.items}
    for removed_id in set(current) - proposed_item_ids:
        changed.append({"id": removed_id, "before": "present", "after": None})
        large.append(removed_id)
    labor_pairs = zip(
        (active.laborRate.low, active.laborRate.typical, active.laborRate.high),
        (proposed.laborRate.low, proposed.laborRate.typical, proposed.laborRate.high),
    )
    if active.laborRate != proposed.laborRate:
        changed.append({"id": "catalog-labor-rate", "before": active.laborRate.typical, "after": proposed.laborRate.typical})
        if any(materially_changed(old, new) for old, new in labor_pairs):
            large.append("catalog-labor-rate")
    active_regions = {region.id: region for region in active.regions}
    for region in proposed.regions:
        prior = active_regions.get(region.id)
        pairs = [] if prior is None else [(prior.materialMultiplier, region.materialMultiplier), (prior.laborMultiplier, region.laborMultiplier)]
        if prior is None or any(old != new for old, new in pairs):
            region_id = f"region:{region.id}"
            changed.append({"id": region_id, "before": None if prior is None else prior.materialMultiplier, "after": region.materialMultiplier})
            if prior is None or any(materially_changed(old, new) for old, new in pairs):
                large.append(region_id)
    proposed_region_ids = {region.id for region in proposed.regions}
    for removed_id in set(active_regions) - proposed_region_ids:
        region_id = f"region:{removed_id}"
        changed.append({"id": region_id, "before": "present", "after": None})
        large.append(region_id)
    return changed, large


@router.get("/draft")
def get_draft(db: Session = Depends(get_db)) -> dict:
    catalog, revision = load_catalog_draft(db)
    return {"catalog": catalog, "revision": revision}


@router.put("/draft")
def put_draft(payload: DraftUpdate, db: Session = Depends(get_db)) -> dict:
    try:
        revision = save_catalog_draft(db, payload.catalog, payload.revision)
    except CostCatalogConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
    return {"catalog": payload.catalog, "revision": revision}


@router.post("/validate")
def validate_draft(catalog: CostCatalog, db: Session = Depends(get_db)) -> dict:
    changed, large = _changed_ranges(load_active_catalog(db), catalog)
    return {"valid": True, "issues": [], "changedRanges": changed, "largeChangeIds": large}


@router.post("/validate-upload")
def validate_upload(payload: CatalogUpload) -> dict:
    try:
        catalog = parse_catalog_upload(payload.catalogCsv.encode(), payload.regionsCsv.encode(), payload.sourcesJson.encode(), payload.version, payload.reviewedAt)
    except CatalogUploadError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    return {"valid": True, "catalog": catalog}


@router.post("/publish")
def publish_draft(payload: PublishRequest, db: Session = Depends(get_db)) -> CostCatalog:
    catalog, revision = load_catalog_draft(db)
    if revision != payload.revision:
        raise HTTPException(status_code=409, detail="cost catalog draft changed; reload before publishing")
    preview = validate_draft(catalog, db)
    missing = set(preview["largeChangeIds"]) - set(payload.acknowledgedLargeChanges)
    if missing:
        raise HTTPException(status_code=422, detail=f"acknowledge large changes: {sorted(missing)}")
    try:
        return publish_catalog_draft(db, payload.revision)
    except CostCatalogConflict as error:
        raise HTTPException(status_code=409, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@router.get("/history")
def history(db: Session = Depends(get_db)) -> list[dict]:
    return catalog_history(db)


@router.post("/sources")
def upload_source(payload: SourceUpload) -> StoredCostSourceFile:
    try:
        contents = base64.b64decode(payload.dataBase64, validate=True)
        return store_source_file(payload.filename, payload.contentType, contents, get_settings().cost_source_storage_path)
    except (binascii.Error, ValueError) as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

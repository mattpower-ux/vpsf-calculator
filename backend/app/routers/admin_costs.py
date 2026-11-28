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
    catalogCsv: str = Field(max_length=2_000_000)
    regionsCsv: str = Field(max_length=2_000_000)
    sourcesJson: str = Field(max_length=2_000_000)


class SourceUpload(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    contentType: str = Field(min_length=1, max_length=120)
    dataBase64: str = Field(min_length=1, max_length=14_000_000)


def _changed_ranges(active: CostCatalog, proposed: CostCatalog):
    current = {item.id: item for item in active.items}
    changed = []
    large = []
    for item in proposed.items:
        prior = current.get(item.id)
        before = prior.fallbackInstalled.typical if prior and prior.fallbackInstalled else None
        after = item.fallbackInstalled.typical if item.fallbackInstalled else None
        if before != after:
            changed.append({"id": item.id, "before": before, "after": after})
            if before and after and abs(after - before) / before > 0.25:
                large.append(item.id)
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
        catalog = parse_catalog_upload(payload.catalogCsv.encode(), payload.regionsCsv.encode(), payload.sourcesJson.encode())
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

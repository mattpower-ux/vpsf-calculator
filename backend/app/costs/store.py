"""Immutable publication and audit persistence for cost catalogs."""

from __future__ import annotations

import json
import hashlib

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.costs.schema import CostCatalog, EstimateRequest, EstimateResponse
from app.costs.seed import load_seed_catalog
from app.models import (
    CostCatalogAuditRecord,
    CostCatalogDraftRecord,
    CostCatalogRecord,
    CostEstimateAuditRecord,
)


def _canonical(payload: dict) -> str:
    return json.dumps(payload, sort_keys=True, separators=(",", ":"))


def publish_catalog(db: Session, catalog: CostCatalog, actor: str, revision: int = 1) -> CostCatalog:
    payload = catalog.model_dump(mode="json")
    existing = db.get(CostCatalogRecord, catalog.version)
    if existing is not None and _canonical(existing.payload) != _canonical(payload):
        raise ValueError("published cost catalog versions are immutable")
    db.execute(update(CostCatalogRecord).values(active=False))
    if existing is None:
        existing = CostCatalogRecord(version=catalog.version, payload=payload, active=True)
        db.add(existing)
    else:
        existing.active = True
    db.add(CostCatalogAuditRecord(action="publish", actor=actor, revision=revision, version=catalog.version))
    db.commit()
    return catalog.model_copy(deep=True)


def seed_cost_catalog(db: Session) -> None:
    seed = load_seed_catalog()
    existing = db.get(CostCatalogRecord, seed.version)
    active = db.scalar(select(CostCatalogRecord).where(CostCatalogRecord.active.is_(True)))
    if existing is None:
        publish_catalog(db, seed, actor="startup-seed")
    elif active is None:
        existing.active = True
        db.commit()
    if db.get(CostCatalogDraftRecord, 1) is None:
        db.add(CostCatalogDraftRecord(id=1, revision=1, payload=seed.model_dump(mode="json")))
        db.commit()


def load_active_catalog(db: Session) -> CostCatalog:
    record = db.scalar(select(CostCatalogRecord).where(CostCatalogRecord.active.is_(True)))
    if record is None:
        raise ValueError("published cost catalog unavailable")
    return CostCatalog.model_validate(record.payload).model_copy(deep=True)


def catalog_history(db: Session) -> list[dict]:
    records = db.scalars(select(CostCatalogRecord).order_by(
        CostCatalogRecord.created_at.desc(), CostCatalogRecord.active.desc(), CostCatalogRecord.version.desc()
    )).all()
    return [
        {"version": record.version, "active": record.active, "createdAt": record.created_at.isoformat()}
        for record in records
    ]


def record_estimate_audit(db: Session, request: EstimateRequest, response: EstimateResponse) -> None:
    identity = "|".join((request.home.address, request.home.city, request.home.state, request.home.zip)).strip("|").lower()
    excluded = {"address", "city", "zip", "parcelId", "latitude", "longitude", "permitEvidence", "photoObservations", "provenance", "sourceNote"}
    request_snapshot = {
        "propertyKey": hashlib.sha256(identity.encode("utf-8")).hexdigest() if identity else None,
        "regionInput": {"state": request.home.state, "metro": request.home.city},
        "home": request.home.model_dump(mode="json", exclude=excluded),
        "actionIds": request.actionIds,
        "corrections": request.corrections,
    }
    db.add(
        CostEstimateAuditRecord(
            catalog_version=response.catalogVersion,
            request_snapshot=request_snapshot,
            response_snapshot=response.model_dump(mode="json"),
        )
    )
    db.commit()


class CostCatalogConflict(ValueError):
    pass


def load_catalog_draft(db: Session) -> tuple[CostCatalog, int]:
    draft = db.get(CostCatalogDraftRecord, 1)
    if draft is None:
        active = load_active_catalog(db)
        draft = CostCatalogDraftRecord(id=1, revision=1, payload=active.model_dump(mode="json"))
        db.add(draft)
        db.commit()
    return CostCatalog.model_validate(draft.payload).model_copy(deep=True), draft.revision


def save_catalog_draft(db: Session, catalog: CostCatalog, revision: int) -> int:
    result = db.execute(
        update(CostCatalogDraftRecord)
        .where(CostCatalogDraftRecord.id == 1, CostCatalogDraftRecord.revision == revision)
        .values(payload=catalog.model_dump(mode="json"), revision=revision + 1)
    )
    if result.rowcount != 1:
        db.rollback()
        raise CostCatalogConflict("cost catalog draft changed; reload before saving")
    db.add(CostCatalogAuditRecord(action="save", actor="admin", revision=revision + 1, version=catalog.version))
    db.commit()
    return revision + 1


def publish_catalog_draft(db: Session, revision: int, actor: str = "admin") -> CostCatalog:
    draft = db.get(CostCatalogDraftRecord, 1)
    if draft is None or draft.revision != revision:
        raise CostCatalogConflict("cost catalog draft changed; reload before publishing")
    catalog = CostCatalog.model_validate(draft.payload)
    return publish_catalog(db, catalog, actor=actor, revision=revision)

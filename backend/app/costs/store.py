"""Immutable publication and audit persistence for cost catalogs."""

from __future__ import annotations

import json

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
    records = db.scalars(select(CostCatalogRecord).order_by(CostCatalogRecord.created_at.desc())).all()
    return [
        {"version": record.version, "active": record.active, "createdAt": record.created_at.isoformat()}
        for record in records
    ]


def record_estimate_audit(db: Session, request: EstimateRequest, response: EstimateResponse) -> None:
    db.add(
        CostEstimateAuditRecord(
            catalog_version=response.catalogVersion,
            request_snapshot=request.model_dump(mode="json"),
            response_snapshot=response.model_dump(mode="json"),
        )
    )
    db.commit()

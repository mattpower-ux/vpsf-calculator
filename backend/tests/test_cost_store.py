import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.costs.seed import load_seed_catalog
from app.costs.store import catalog_history, load_active_catalog, publish_catalog, seed_cost_catalog
from app.db import Base
from app.models import CostCatalogRecord


@pytest.fixture
def db():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        yield session


def test_first_start_seed_is_idempotent_and_loads_detached_catalog(db):
    seed_cost_catalog(db)
    seed_cost_catalog(db)
    records = db.scalars(select(CostCatalogRecord)).all()
    assert len(records) == 1
    assert records[0].active is True
    first = load_active_catalog(db)
    second = load_active_catalog(db)
    assert first == second
    assert first is not second
    first.items[0].included.append("mutation")
    assert first != load_active_catalog(db)


def test_published_versions_are_immutable_and_only_one_is_active(db):
    seed_cost_catalog(db)
    original = load_active_catalog(db)
    changed = original.model_copy(deep=True)
    changed.version = "cost-catalog-v2"
    changed.items[0].name = "Updated scope"
    publish_catalog(db, changed, actor="test-admin")

    records = db.scalars(select(CostCatalogRecord).order_by(CostCatalogRecord.created_at)).all()
    assert len(records) == 2
    assert sum(record.active for record in records) == 1
    assert load_active_catalog(db).version == "cost-catalog-v2"
    # Database clock precision can give consecutive publications the same timestamp.
    records[1].created_at = records[0].created_at
    db.commit()
    assert [row["version"] for row in catalog_history(db)] == ["cost-catalog-v2", "cost-catalog-v1"]

    conflicting = changed.model_copy(deep=True)
    conflicting.items[0].name = "Silent overwrite"
    with pytest.raises(ValueError, match="immutable"):
        publish_catalog(db, conflicting, actor="test-admin")

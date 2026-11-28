from pathlib import Path
import shutil
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.admin_auth import require_admin_session
from app.costs.importer import CatalogUploadError, parse_catalog_upload
from app.costs.seed import DATA_DIR, load_seed_catalog
from app.costs.source_files import store_source_file
from app.costs.store import load_active_catalog, seed_cost_catalog
from app.db import Base
from app.routers import admin_costs


def _bytes(name):
    return (DATA_DIR / name).read_bytes()


@pytest.fixture
def db(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'admin-costs.db'}")
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        seed_cost_catalog(session)
        yield session
    engine.dispose()


def test_admin_routes_require_authentication():
    for route in admin_costs.router.routes:
        assert any(dependency.call is require_admin_session for dependency in route.dependant.dependencies)


def test_bounded_utf8_import_is_deterministic_and_complete():
    first = parse_catalog_upload(
        _bytes("cost_catalog_v1.csv"),
        _bytes("cost_regions_v1.csv"),
        _bytes("cost_sources_v1.json"),
    )
    second = parse_catalog_upload(
        _bytes("cost_catalog_v1.csv"),
        _bytes("cost_regions_v1.csv"),
        _bytes("cost_sources_v1.json"),
    )
    assert first == second == load_seed_catalog()
    with pytest.raises(CatalogUploadError):
        parse_catalog_upload(b"\xff", _bytes("cost_regions_v1.csv"), _bytes("cost_sources_v1.json"))
    with pytest.raises(CatalogUploadError):
        parse_catalog_upload(b"x" * (2_000_001), b"", b"[]")

    versioned = parse_catalog_upload(
        _bytes("cost_catalog_v1.csv"), _bytes("cost_regions_v1.csv"), _bytes("cost_sources_v1.json"),
        version="cost-catalog-v2", reviewed_at="2026-12-01",
    )
    assert versioned.version == "cost-catalog-v2"
    assert versioned.reviewedAt == "2026-12-01"


def test_malformed_partial_draft_leaves_active_and_draft_unchanged(db):
    before_active = load_active_catalog(db)
    before_draft = admin_costs.get_draft(db)
    with pytest.raises(HTTPException) as error:
        admin_costs.validate_upload(
            admin_costs.CatalogUpload(catalogCsv="id,name\npartial,row", regionsCsv="", sourcesJson="[]")
        )
    assert error.value.status_code == 422
    assert load_active_catalog(db) == before_active
    assert admin_costs.get_draft(db) == before_draft


def test_optimistic_revision_preview_publish_and_history(db):
    draft = admin_costs.get_draft(db)
    changed = draft["catalog"].model_copy(deep=True)
    changed.version = "cost-catalog-admin-v2"
    changed.items[0].fallbackInstalled.typical += 1000
    saved = admin_costs.put_draft(admin_costs.DraftUpdate(revision=draft["revision"], catalog=changed), db)
    assert saved["revision"] == draft["revision"] + 1
    with pytest.raises(HTTPException) as conflict:
        admin_costs.put_draft(admin_costs.DraftUpdate(revision=draft["revision"], catalog=changed), db)
    assert conflict.value.status_code == 409
    preview = admin_costs.validate_draft(saved["catalog"], db)
    assert preview["valid"] is True
    assert preview["changedRanges"]
    published = admin_costs.publish_draft(admin_costs.PublishRequest(revision=saved["revision"], acknowledgedLargeChanges=preview["largeChangeIds"]), db)
    assert published.version == "cost-catalog-admin-v2"
    assert admin_costs.history(db)[0]["version"] == "cost-catalog-admin-v2"


def test_component_and_contingency_changes_are_previewed_and_guarded(db):
    active = load_active_catalog(db)
    changed = active.model_copy(deep=True)
    changed.version = "cost-catalog-component-v2"
    changed.items[0].fixedCosts.typical *= 2
    preview = admin_costs.validate_draft(changed, db)
    assert changed.items[0].id in preview["largeChangeIds"]

    changed.items[1].material = changed.items[1].fallbackInstalled
    changed.laborRate.typical *= 2
    changed.regions[0].laborMultiplier *= 1.5
    preview = admin_costs.validate_draft(changed, db)
    assert changed.items[1].id in preview["largeChangeIds"]
    assert "catalog-labor-rate" in preview["largeChangeIds"]
    assert f"region:{changed.regions[0].id}" in preview["largeChangeIds"]


def test_item_and_region_deletions_require_acknowledgment_and_national_fallback(db):
    active = load_active_catalog(db)
    changed = active.model_copy(deep=True)
    changed.version = "cost-catalog-delete-v2"
    removed_item = changed.items.pop()
    # Preserve action coverage so this specifically exercises deletion review.
    changed.items[0].actionIds = list(dict.fromkeys(changed.items[0].actionIds + removed_item.actionIds))
    removed_region = changed.regions.pop(0)
    preview = admin_costs.validate_draft(changed, db)
    assert removed_item.id in preview["largeChangeIds"]
    assert f"region:{removed_region.id}" in preview["largeChangeIds"]

    changed.regions = [region for region in changed.regions if region.id != "us-national"]
    with pytest.raises(ValueError, match="us-national"):
        type(active).model_validate(changed.model_dump())


def test_source_documents_are_checksum_named_and_safely_bounded():
    root = Path("tmp") / f"test-cost-source-{uuid4().hex}"
    try:
        stored = store_source_file("reviewed-costs.pdf", "application/pdf", b"%PDF-reviewed", root)
        assert stored.relativePath.startswith("cost-estimator/sources/")
        assert (root / Path(stored.relativePath)).read_bytes() == b"%PDF-reviewed"
        assert store_source_file("duplicate.pdf", "application/pdf", b"%PDF-reviewed", root).checksum == stored.checksum
        for filename, mime, payload in [
            ("../escape.pdf", "application/pdf", b"x"),
            ("script.html", "text/html", b"x"),
            ("huge.csv", "text/csv", b"x" * (10_000_001)),
        ]:
            with pytest.raises(ValueError):
                store_source_file(filename, mime, payload, root)
    finally:
        shutil.rmtree(root, ignore_errors=True)

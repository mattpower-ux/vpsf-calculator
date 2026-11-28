from datetime import date

from app.costs.actions import ACTIVE_COST_ACTION_IDS
from app.costs.seed import load_seed_catalog, seed_catalog_payload


def test_seed_catalog_covers_all_active_actions():
    catalog = load_seed_catalog()
    covered = {action for item in catalog.items if item.active for action in item.actionIds}
    assert covered == ACTIVE_COST_ACTION_IDS
    for item in catalog.items:
        assert item.fallbackInstalled or item.material or item.laborHours or item.fixedCosts


def test_seed_sources_are_reviewed_and_public():
    catalog = load_seed_catalog()
    for source in catalog.sources:
        assert str(source.url).startswith("https://")
        assert date.fromisoformat(source.publishedAt)
        assert date.fromisoformat(source.reviewedAt)
        assert source.licensingNote


def test_seed_rows_have_distinct_homeowner_scopes():
    catalog = load_seed_catalog()
    assert len(catalog.items) >= len(ACTIVE_COST_ACTION_IDS)
    assert len({item.id for item in catalog.items}) == len(catalog.items)
    assert len({item.name for item in catalog.items}) >= len(ACTIVE_COST_ACTION_IDS) - 2
    assert all(item.included and item.excluded for item in catalog.items)


def test_seed_loader_is_deterministic_but_detached():
    first = load_seed_catalog()
    second = load_seed_catalog()
    assert first == second
    assert first is not second
    first.items[0].included.append("mutation")
    assert first != load_seed_catalog()
    assert seed_catalog_payload() == load_seed_catalog().model_dump(mode="json")

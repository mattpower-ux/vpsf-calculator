from app.costs.regions import resolve_region
from app.costs.schema import RegionalFactor
from app.costs.seed import load_seed_catalog
from app.schemas import PropertyInput


def test_resolves_exact_state_before_national_fallback():
    catalog = load_seed_catalog()
    result = resolve_region(PropertyInput(state="FL"), catalog)
    assert result.id == "south"
    assert result.label == "US South"
    assert result.fallback is False


def test_configured_metro_wins_when_city_and_state_match():
    catalog = load_seed_catalog()
    catalog.regions.append(
        RegionalFactor(
            id="tampa-fl",
            label="Tampa metro",
            states=[],
            metros=["Tampa, FL"],
            materialMultiplier=1.03,
            laborMultiplier=1.08,
            reviewedAt="2026-11-28",
            sourceIds=["bls-regional"],
        )
    )
    result = resolve_region(PropertyInput(city=" Tampa ", state="fl"), catalog)
    assert result.id == "tampa-fl"
    assert result.materialMultiplier == 1.03


def test_missing_or_invalid_location_uses_labeled_national_factor():
    catalog = load_seed_catalog()
    for state in ("", "Florida", "??"):
        first = resolve_region(PropertyInput(state=state), catalog)
        second = resolve_region(PropertyInput(state=state), catalog)
        assert first == second
        assert first.id == "us-national"
        assert first.label == "National planning factor"
        assert first.materialMultiplier == 1.0
        assert first.laborMultiplier == 1.0
        assert first.fallback is True

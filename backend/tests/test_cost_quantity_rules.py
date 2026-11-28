import pytest

from app.costs.quantities import derive_quantity
from app.costs.seed import load_seed_catalog
from app.schemas import PropertyInput


def _item(rule):
    return next(item for item in load_seed_catalog().items if item.quantityRule == rule)


@pytest.mark.parametrize(
    ("rule", "home", "expected_min"),
    [
        ("whole-home", PropertyInput(), 1),
        ("floor-area", PropertyInput(squareFeet="1800"), 1800),
        ("roof-area-proxy", PropertyInput(squareFeet="1800", stories="2"), 990),
        ("wall-area-proxy", PropertyInput(squareFeet="1800", stories="2"), 1200),
        ("bathroom-fixtures", PropertyInput(bathrooms="2"), 2),
        ("openings-proxy", PropertyInput(squareFeet="1800"), 10),
        ("hvac-capacity-proxy", PropertyInput(squareFeet="1800"), 2),
        ("device-count", PropertyInput(), 1),
    ],
)
def test_quantity_rules_return_bounded_nonzero_results(rule, home, expected_min):
    result = derive_quantity(_item(rule), home, {})
    assert result.quantity >= expected_min
    assert result.quantity > 0
    assert result.unit
    assert result.basis
    assert result.confidencePenalty >= 0
    assert isinstance(result.assumptions, list)


def test_linear_feet_proxy_and_missing_data_have_bounded_fallbacks():
    item = _item("whole-home").model_copy(update={"quantityRule": "linear-feet-proxy", "unit": "linear_foot"})
    known = derive_quantity(item, PropertyInput(squareFeet="2000"), {})
    missing = derive_quantity(item, PropertyInput(squareFeet="n/a"), {})
    assert known.quantity > 0
    assert missing.quantity > 0
    assert missing.confidencePenalty > known.confidencePenalty


def test_explicit_corrections_win_over_home_facts():
    cases = [
        ("floor-area", "squareFeet", 2200),
        ("roof-area-proxy", "roofArea", 3000),
        ("wall-area-proxy", "wallArea", 4000),
        ("bathroom-fixtures", "bathroomFixtures", 7),
        ("openings-proxy", "openings", 18),
        ("hvac-capacity-proxy", "hvacTons", 4),
        ("linear-feet-proxy", "linearFeet", 250),
        ("device-count", "deviceCount", 3),
    ]
    for rule, key, value in cases:
        item = _item(rule) if rule != "linear-feet-proxy" else _item("whole-home").model_copy(update={"quantityRule": rule})
        result = derive_quantity(item, PropertyInput(squareFeet="900"), {key: value})
        assert result.quantity == value
        assert result.confidencePenalty == 0
        assert "homeowner" in result.basis.lower()


def test_invalid_home_values_never_become_zero():
    home = PropertyInput(squareFeet="0", stories="0", bathrooms="-3")
    for rule in ("floor-area", "roof-area-proxy", "wall-area-proxy", "bathroom-fixtures", "openings-proxy", "hvac-capacity-proxy"):
        assert derive_quantity(_item(rule), home, {}).quantity > 0

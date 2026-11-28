from copy import deepcopy
from datetime import UTC, datetime

import pytest
from pydantic import ValidationError

from app.costs.engine import estimate_costs
from app.costs.schema import CostBand, EstimateRequest
from app.costs.seed import load_seed_catalog
from app.schemas import PropertyInput


NOW = datetime(2026, 11, 28, 12, 0, tzinfo=UTC)


def test_engine_is_deterministic_aggregates_multiple_assemblies_and_does_not_mutate():
    catalog = load_seed_catalog()
    base = next(item for item in catalog.items if "roofing" in item.actionIds)
    catalog.items.append(base.model_copy(update={"id": "roofing-flashing", "name": "Roof flashing allowance", "fallbackInstalled": CostBand(low=500, typical=900, high=1800)}))
    request = EstimateRequest(home=PropertyInput(squareFeet="2000", stories="2", state="FL"), actionIds=["roofing", "roofing"])
    catalog_before = deepcopy(catalog)
    request_before = deepcopy(request)

    first = estimate_costs(request, catalog, NOW)
    second = estimate_costs(request, catalog, NOW)

    assert first == second
    assert first.estimatedAt == "2026-11-28T12:00:00+00:00"
    assert len(first.estimates) == 1
    assert len(first.estimates[0].assemblies) == 2
    assert first.total == first.estimates[0].installed
    assert first.region.id == "south"
    assert catalog == catalog_before
    assert request == request_before


def test_component_math_applies_factors_contingency_minimums_and_outward_rounding():
    catalog = load_seed_catalog()
    result = estimate_costs(
        EstimateRequest(home=PropertyInput(squareFeet="1800", stories="2", state="MA"), actionIds=["roof-replacement"]),
        catalog,
        NOW,
    )
    estimate = result.estimates[0]
    assembly = estimate.assemblies[0]
    assert assembly.material and assembly.labor and assembly.fixed
    assert estimate.installed.low % 100 == 0
    assert estimate.installed.high % 100 == 0
    assert estimate.installed.low >= 5000
    assert estimate.installed.low <= estimate.installed.typical <= estimate.installed.high
    assert assembly.excluded


def test_unknown_hvac_still_returns_positive_preliminary_range_and_questions():
    result = estimate_costs(
        EstimateRequest(home=PropertyInput(hvac="Unknown", hvacAge="Unknown"), actionIds=["hvac-replacement"]),
        load_seed_catalog(),
        NOW,
    )
    estimate = result.estimates[0]
    assert estimate.confidence == "preliminary"
    assert 0 < estimate.installed.low <= estimate.installed.typical <= estimate.installed.high
    assert estimate.assumptions
    assert 1 <= len(estimate.questions) <= 2


def test_reviewed_installed_range_is_a_floor_for_incomplete_component_rows():
    result = estimate_costs(
        EstimateRequest(home=PropertyInput(squareFeet="2000", stories="1", state="FL"), actionIds=["hvac-replacement", "fire-resistant-siding"]),
        load_seed_catalog(),
        NOW,
    )
    by_action = {item.actionId: item for item in result.estimates}
    assert by_action["hvac-replacement"].installed.typical >= 13_300
    assert by_action["fire-resistant-siding"].installed.typical >= 26_600
    assert by_action["hvac-replacement"].confidence == "preliminary"


def test_fallback_dominated_whole_home_scope_is_not_high_confidence():
    result = estimate_costs(
        EstimateRequest(home=PropertyInput(state="FL"), actionIds=["moisture-control"]),
        load_seed_catalog(),
        NOW,
    )
    assert result.estimates[0].confidence == "preliminary"


def test_labor_rate_is_versioned_in_the_catalog():
    catalog = load_seed_catalog()
    item = next(item for item in catalog.items if item.id == "roof-replacement")
    item.fixedCosts = None
    item.material = None
    item.fallbackInstalled = None
    item.laborHours = CostBand(low=1, typical=1, high=1)
    item.quantityRule = "whole-home"
    catalog.laborRate = CostBand(low=100, typical=110, high=120)
    result = estimate_costs(EstimateRequest(home=PropertyInput(squareFeet="1"), actionIds=["roof-replacement"]), catalog, NOW)
    assert result.estimates[0].assemblies[0].labor.typical == 110


def test_unknown_actions_are_rejected_and_totals_cover_multiple_actions():
    with pytest.raises(ValidationError):
        EstimateRequest(home=PropertyInput(), actionIds=["made-up"])
    result = estimate_costs(
        EstimateRequest(home=PropertyInput(), actionIds=["hvac-replacement", "water-heater-replacement"]),
        load_seed_catalog(),
        NOW,
    )
    assert len(result.estimates) == 2
    assert result.total.low == sum(item.installed.low for item in result.estimates)
    assert result.total.typical == sum(item.installed.typical for item in result.estimates)
    assert result.total.high == sum(item.installed.high for item in result.estimates)

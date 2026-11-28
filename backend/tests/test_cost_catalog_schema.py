import ast
import inspect
import math

import pytest
from pydantic import ValidationError

from app.advice.context import needs
from app.costs.actions import ACTIVE_COST_ACTION_IDS
from app.costs.schema import CostBand, CostCatalog, CostItem, CostSource, EstimateRequest
from app.schemas import PropertyInput


def _source():
    return CostSource(
        id="source-1",
        publisher="Example Publisher",
        title="Installed cost guide",
        url="https://example.com/cost-guide",
        publishedAt="2026-01-01",
        reviewedAt="2026-11-28",
        licensingNote="Public summary values; no proprietary table copied.",
    )


def _item(**overrides):
    values = {
        "id": "roof-basic",
        "actionIds": ["roofing"],
        "pillar": "resilience",
        "category": "roofing",
        "name": "Roof replacement",
        "unit": "square_foot",
        "quantityRule": "roof-area-proxy",
        "material": CostBand(low=3, typical=5, high=8),
        "laborHours": CostBand(low=0.05, typical=0.1, high=0.2),
        "fixedCosts": CostBand(low=500, typical=800, high=1200),
        "minimumCharge": 2500,
        "contingencyLow": 0.05,
        "contingencyHigh": 0.2,
        "included": ["standard tear-off"],
        "excluded": ["structural repair"],
        "fallbackInstalled": CostBand(low=9000, typical=14000, high=24000),
        "sourceIds": ["source-1"],
        "active": True,
    }
    values.update(overrides)
    return CostItem(**values)


def _coverage_items():
    return [
        _item(id=f"fallback-{action}", actionIds=[action], quantityRule="whole-home")
        for action in sorted(ACTIVE_COST_ACTION_IDS)
    ]


def _catalog(items=None):
    return CostCatalog(
        version="2026.11.28",
        reviewedAt="2026-11-28",
        sources=[_source()],
        items=_coverage_items() if items is None else items,
        regions=[],
    )


def test_active_cost_actions_cover_every_emitted_need():
    tree = ast.parse(inspect.getsource(needs))
    emitted = {
        node.args[0].value
        for node in ast.walk(tree)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Name)
        and node.func.id == "add"
        and node.args
        and isinstance(node.args[0], ast.Constant)
        and isinstance(node.args[0].value, str)
    }
    emitted.update(
        value.value
        for node in ast.walk(tree)
        if isinstance(node, (ast.List, ast.Tuple))
        for value in node.elts
        if isinstance(value, ast.Constant)
        and isinstance(value.value, str)
        and value.value in ACTIVE_COST_ACTION_IDS
    )

    assert emitted <= ACTIVE_COST_ACTION_IDS
    assert {"roof-replacement", "hvac-replacement", "water-heater-replacement"} <= ACTIVE_COST_ACTION_IDS


def test_catalog_rejects_invalid_ranges_and_unknown_rules():
    with pytest.raises(ValidationError):
        CostBand(low=10, typical=5, high=20)
    with pytest.raises(ValidationError):
        CostBand(low=1, typical=2, high=math.inf)
    with pytest.raises(ValidationError):
        _item(quantityRule="invented_rule")
    with pytest.raises(ValidationError):
        _catalog(_coverage_items() + [_item(id="fallback-roofing")])
    with pytest.raises(ValidationError):
        CostSource(id="x", publisher="P", title="T", url="https://example.com", publishedAt="", reviewedAt="", licensingNote="")


def test_catalog_requires_specific_or_fallback_coverage():
    with pytest.raises(ValidationError):
        _catalog(_coverage_items() + [_item(id="unknown", actionIds=["not-a-real-action"])])
    with pytest.raises(ValidationError):
        invalid = _coverage_items()
        invalid[0] = invalid[0].model_copy(update={"fallbackInstalled": None, "material": None, "laborHours": None, "fixedCosts": None})
        _catalog(invalid)
    with pytest.raises(ValidationError):
        _catalog(_coverage_items()[1:])


def test_estimate_request_corrections_are_bounded_and_allowlisted():
    EstimateRequest(home=PropertyInput(), actionIds=["roofing"], corrections={"squareFeet": 1800})
    with pytest.raises(ValidationError):
        EstimateRequest(home=PropertyInput(), actionIds=["roofing"], corrections={"secretMultiplier": 2})
    with pytest.raises(ValidationError):
        EstimateRequest(home=PropertyInput(), actionIds=["roofing"], corrections={"squareFeet": 0})
    with pytest.raises(ValidationError):
        EstimateRequest(home=PropertyInput(), actionIds=["roofing"], corrections={f"rooms{i}": i + 1 for i in range(65)})

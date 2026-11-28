"""Pure named project-quantity rules with bounded homeowner-safe fallbacks."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Callable

from app.costs.schema import CostItem
from app.schemas import PropertyInput


@dataclass(frozen=True)
class QuantityResult:
    quantity: float
    unit: str
    basis: str
    confidencePenalty: int
    assumptions: list[str]


DEFAULT_SQUARE_FEET = 1800.0
MIN_SQUARE_FEET = 300.0
MAX_SQUARE_FEET = 20000.0


def _positive(value, maximum: float) -> float | None:
    try:
        number = float(str(value).replace(",", "").strip())
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) and 0 < number <= maximum else None


def _result(item, quantity, basis, penalty, assumptions=None):
    return QuantityResult(
        quantity=round(max(float(quantity), 0.1), 2),
        unit=item.unit,
        basis=basis,
        confidencePenalty=penalty,
        assumptions=list(assumptions or []),
    )


def _corrected(item, corrections, key):
    value = corrections.get(key)
    return _result(item, value, f"Homeowner-provided {key}", 0) if value is not None else None


def _floor_area(item, home, corrections):
    if result := _corrected(item, corrections, "squareFeet"):
        return result
    area = _positive(home.squareFeet, MAX_SQUARE_FEET)
    if area:
        return _result(item, area, "Recorded home floor area", 0)
    return _result(item, DEFAULT_SQUARE_FEET, "National home-size fallback", 2, ["Home floor area is unknown; 1,800 sq ft is used for planning."])


def _whole_home(item, home, corrections):
    return _result(item, 1, "One whole-home project", 1)


def _roof_area(item, home, corrections):
    if result := _corrected(item, corrections, "roofArea"):
        return result
    floor = _positive(home.squareFeet, MAX_SQUARE_FEET)
    stories = _positive(home.stories, 6)
    if floor and stories:
        return _result(item, max(500, floor / stories * 1.1), "Floor-area roof proxy", 1, ["Assumes equal floor footprints and 10% slope/overhang allowance."])
    return _result(item, 2200, "National roof-area fallback", 3, ["Measured roof area and reliable floor geometry are unavailable."])


def _wall_area(item, home, corrections):
    if result := _corrected(item, corrections, "wallArea"):
        return result
    floor = _positive(home.squareFeet, MAX_SQUARE_FEET)
    stories = _positive(home.stories, 6) or 1
    if floor:
        footprint = floor / stories
        area = 4 * math.sqrt(footprint) * 9 * stories * 0.85
        return _result(item, max(800, area), "Exterior-wall geometry proxy", 2, ["Assumes a compact footprint, 9-foot walls, and 15% openings."])
    return _result(item, 1800, "National wall-area fallback", 3, ["Exterior dimensions are unavailable."])


def _bathroom_fixtures(item, home, corrections):
    if result := _corrected(item, corrections, "bathroomFixtures"):
        return result
    bathrooms = _positive(home.bathrooms, 20)
    if bathrooms:
        return _result(item, max(1, round(bathrooms * 3)), "Recorded bathrooms × three fixtures", 1)
    return _result(item, 6, "Two-bathroom fixture fallback", 3, ["Bathroom and fixture counts are unavailable."])


def _openings(item, home, corrections):
    if result := _corrected(item, corrections, "openings"):
        return result
    floor = _positive(home.squareFeet, MAX_SQUARE_FEET)
    if floor:
        return _result(item, min(40, max(8, round(floor / 150))), "Home-size opening proxy", 2, ["Uses one exterior opening per 150 sq ft, bounded from 8 to 40."])
    return _result(item, 12, "National opening-count fallback", 3, ["Window, door, and vent counts are unavailable."])


def _hvac_capacity(item, home, corrections):
    if result := _corrected(item, corrections, "hvacTons"):
        return result
    floor = _positive(home.squareFeet, MAX_SQUARE_FEET)
    if floor:
        return _result(item, min(8, max(1.5, math.ceil(floor / 600 * 2) / 2)), "Floor-area capacity proxy", 2, ["Planning proxy only; contractor load calculation is required."])
    return _result(item, 3, "National HVAC-capacity fallback", 3, ["Floor area and equipment capacity are unavailable."])


def _linear_feet(item, home, corrections):
    if result := _corrected(item, corrections, "linearFeet"):
        return result
    floor = _positive(home.squareFeet, MAX_SQUARE_FEET)
    if floor:
        return _result(item, max(80, 4 * math.sqrt(floor)), "Compact-footprint perimeter proxy", 2)
    return _result(item, 180, "National linear-foot fallback", 3, ["Measured project length is unavailable."])


def _device_count(item, home, corrections):
    if result := _corrected(item, corrections, "deviceCount"):
        return result
    return _result(item, 1, "One-device planning scope", 2, ["Exact device or zone count is not recorded."])


QUANTITY_RULES: dict[str, Callable] = {
    "whole-home": _whole_home,
    "floor-area": _floor_area,
    "roof-area-proxy": _roof_area,
    "wall-area-proxy": _wall_area,
    "bathroom-fixtures": _bathroom_fixtures,
    "openings-proxy": _openings,
    "hvac-capacity-proxy": _hvac_capacity,
    "linear-feet-proxy": _linear_feet,
    "device-count": _device_count,
}


def derive_quantity(item: CostItem, home: PropertyInput, corrections: dict[str, float]) -> QuantityResult:
    try:
        rule = QUANTITY_RULES[item.quantityRule]
    except KeyError as exc:
        raise ValueError(f"unknown quantity rule: {item.quantityRule}") from exc
    return rule(item, home, corrections)

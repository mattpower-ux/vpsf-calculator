"""Deterministic installed-cost calculations for homeowner planning."""

from __future__ import annotations

import math
from datetime import UTC, datetime

from app.costs.quantities import derive_quantity
from app.costs.regions import resolve_region
from app.costs.schema import (
    CostBand,
    CostCatalog,
    EstimateAssembly,
    EstimateLine,
    EstimateRegion,
    EstimateRequest,
    EstimateResponse,
)


ROUNDING = 100


def _band_map(band: CostBand, function) -> CostBand:
    return CostBand(low=function(band.low), typical=function(band.typical), high=function(band.high))


def _component(band: CostBand | None, multiplier: float) -> CostBand | None:
    return _band_map(band, lambda value: value * multiplier) if band else None


def _sum_bands(bands: list[CostBand]) -> CostBand:
    return CostBand(
        low=sum(band.low for band in bands),
        typical=sum(band.typical for band in bands),
        high=sum(band.high for band in bands),
    )


def _round_installed(band: CostBand, minimum: float) -> CostBand:
    low = max(minimum, math.floor(band.low / ROUNDING) * ROUNDING)
    typical = max(low, round(band.typical / ROUNDING) * ROUNDING)
    high = max(typical, math.ceil(band.high / ROUNDING) * ROUNDING)
    return CostBand(low=low, typical=typical, high=high)


def _questions(rule: str) -> list[str]:
    return {
        "floor-area": ["What is the home's conditioned floor area?"],
        "roof-area-proxy": ["What is the measured roof area?", "How complex or steep is the roof?"],
        "wall-area-proxy": ["What is the exterior wall area?", "How many stories and openings does the home have?"],
        "bathroom-fixtures": ["How many fixtures will be replaced?"],
        "openings-proxy": ["How many windows, doors, or vents are in scope?"],
        "hvac-capacity-proxy": ["What is the equipment capacity in tons?", "Will existing distribution be reused?"],
        "linear-feet-proxy": ["How many linear feet are in scope?"],
        "device-count": ["How many devices or zones are needed?"],
        "whole-home": ["Which parts of the home are included in the project?"],
    }.get(rule, [])[:2]


def _confidence(penalty: int) -> str:
    if penalty <= 1:
        return "high"
    if penalty <= 3:
        return "medium"
    return "preliminary"


def _assembly(item, request, catalog, region):
    quantity = derive_quantity(item, request.home, request.corrections)
    material = _component(item.material, quantity.quantity * region.materialMultiplier)
    labor = None
    if item.laborHours:
        labor = CostBand(
            low=item.laborHours.low * catalog.laborRate.low * quantity.quantity * region.laborMultiplier,
            typical=item.laborHours.typical * catalog.laborRate.typical * quantity.quantity * region.laborMultiplier,
            high=item.laborHours.high * catalog.laborRate.high * quantity.quantity * region.laborMultiplier,
        )
    fixed = item.fixedCosts
    components = [band for band in (material, labor, fixed) if band is not None]
    fallback_used = not components

    if fallback_used:
        factor = (region.materialMultiplier + region.laborMultiplier) / 2
        subtotal = _component(item.fallbackInstalled, factor)
    else:
        subtotal = _sum_bands(components)
    if subtotal is None:
        raise ValueError(f"cost item {item.id} has no usable cost basis")

    contingency_typical = (item.contingencyLow + item.contingencyHigh) / 2
    installed = CostBand(
        low=subtotal.low * (1 + item.contingencyLow),
        typical=subtotal.typical * (1 + contingency_typical),
        high=subtotal.high * (1 + item.contingencyHigh),
    )
    fallback_floor_applied = False
    if item.fallbackInstalled is not None:
        factor = (region.materialMultiplier + region.laborMultiplier) / 2
        fallback_floor = _component(item.fallbackInstalled, factor)
        fallback_floor_applied = any(
            fallback > calculated
            for fallback, calculated in zip(
                (fallback_floor.low, fallback_floor.typical, fallback_floor.high),
                (installed.low, installed.typical, installed.high),
            )
        )
        installed = CostBand(
            low=max(installed.low, fallback_floor.low),
            typical=max(installed.typical, fallback_floor.typical),
            high=max(installed.high, fallback_floor.high),
        )
    installed = _round_installed(installed, item.minimumCharge)
    assumptions = list(quantity.assumptions)
    if fallback_used:
        assumptions.append("A broad installed-project band is used because detailed component quantities are unavailable.")
    elif fallback_floor_applied:
        assumptions.append("The reviewed installed-project band is applied as a floor when component detail is incomplete.")
    assumptions.append(f"Regional basis: {region.label}.")
    sources = [source for source in catalog.sources if source.id in item.sourceIds]
    penalty = quantity.confidencePenalty + int(region.fallback) + int(fallback_used) + (4 if fallback_floor_applied else 0)
    return (
        EstimateAssembly(
            itemId=item.id,
            name=item.name,
            installed=installed,
            material=material,
            labor=labor,
            fixed=fixed,
            quantity=quantity.quantity,
            unit=quantity.unit,
            quantityBasis=quantity.basis,
            included=item.included,
            excluded=item.excluded,
            assumptions=assumptions,
            sources=sources,
        ),
        penalty,
        assumptions,
        _questions(item.quantityRule),
    )


def estimate_costs(
    request: EstimateRequest,
    catalog: CostCatalog,
    now: datetime | None = None,
) -> EstimateResponse:
    """Return deterministic, reproducible planning ranges for requested actions."""
    timestamp = now or datetime.now(UTC)
    if timestamp.tzinfo is None:
        timestamp = timestamp.replace(tzinfo=UTC)
    region = resolve_region(request.home, catalog)
    estimates = []

    for action_id in request.actionIds:
        matches = [item for item in catalog.items if item.active and action_id in item.actionIds]
        if not matches:
            raise ValueError(f"published catalog has no estimate for {action_id}")
        assemblies = []
        penalties = []
        assumptions = []
        questions = []
        for item in matches:
            assembly, penalty, item_assumptions, item_questions = _assembly(item, request, catalog, region)
            assemblies.append(assembly)
            penalties.append(penalty)
            assumptions.extend(item_assumptions)
            questions.extend(item_questions)
        installed = _sum_bands([assembly.installed for assembly in assemblies])
        penalty = max(penalties)
        estimates.append(
            EstimateLine(
                actionId=action_id,
                name=matches[0].name,
                installed=installed,
                confidence=_confidence(penalty),
                confidenceReasons=[f"Quantity/region fallback penalty: {penalty}"],
                assumptions=list(dict.fromkeys(assumptions)),
                questions=list(dict.fromkeys(questions))[:2],
                assemblies=assemblies,
            )
        )

    total = _sum_bands([estimate.installed for estimate in estimates])
    return EstimateResponse(
        catalogVersion=catalog.version,
        estimatedAt=timestamp.isoformat(),
        region=EstimateRegion(id=region.id, label=region.label, basis=region.basis),
        estimates=estimates,
        total=total,
    )

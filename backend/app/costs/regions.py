"""Deterministic broad-region resolution for homeowner planning estimates."""

from __future__ import annotations

from dataclasses import dataclass

from app.costs.schema import CostCatalog
from app.schemas import PropertyInput


@dataclass(frozen=True)
class ResolvedRegion:
    id: str
    label: str
    materialMultiplier: float
    laborMultiplier: float
    basis: str
    fallback: bool


def _state(value: str) -> str:
    normalized = (value or "").strip().upper()
    return normalized if len(normalized) == 2 and normalized.isalpha() else ""


def _city(value: str) -> str:
    return " ".join((value or "").strip().casefold().split())


def _resolved(region, basis: str, fallback: bool = False) -> ResolvedRegion:
    return ResolvedRegion(
        id=region.id,
        label=region.label,
        materialMultiplier=region.materialMultiplier,
        laborMultiplier=region.laborMultiplier,
        basis=basis,
        fallback=fallback,
    )


def resolve_region(home: PropertyInput, catalog: CostCatalog) -> ResolvedRegion:
    """Prefer configured metro, then state group, then national factor."""
    state = _state(home.state)
    city = _city(home.city)
    if state and city:
        target = f"{city}, {state.casefold()}"
        for region in catalog.regions:
            metros = {" ".join(value.strip().casefold().split()) for value in region.metros}
            if target in metros:
                return _resolved(region, f"Configured metro match: {home.city.strip()}, {state}")
    if state:
        for region in catalog.regions:
            if state in {value.strip().upper() for value in region.states}:
                return _resolved(region, f"Broad state group for {state}")
    national = next((region for region in catalog.regions if region.id == "us-national"), None)
    if national is None:
        raise ValueError("cost catalog is missing us-national regional factor")
    return _resolved(national, "No supported state or metro match", fallback=True)

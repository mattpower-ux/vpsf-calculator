"""Load the reviewed, repository-owned version-one cost catalog."""

from __future__ import annotations

import csv
import json
from functools import lru_cache
from pathlib import Path

from app.costs.schema import CostBand, CostCatalog, CostItem, RegionalFactor


DATA_DIR = Path(__file__).resolve().parents[1] / "data"


def _parts(value: str) -> list[str]:
    return [part.strip() for part in (value or "").split("|") if part.strip()]


def _number(value: str, default: float | None = None) -> float | None:
    text = (value or "").strip()
    return float(text) if text else default


def _band(row: dict[str, str], prefix: str) -> CostBand | None:
    values = [_number(row.get(f"{prefix}_{key}", "")) for key in ("low", "typical", "high")]
    if all(value is None for value in values):
        return None
    if any(value is None for value in values):
        raise ValueError(f"partial {prefix} band in {row.get('id', 'unknown row')}")
    return CostBand(low=values[0], typical=values[1], high=values[2])


def _read_csv(name: str) -> list[dict[str, str]]:
    with (DATA_DIR / name).open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


@lru_cache(maxsize=1)
def _serialized_seed() -> str:
    with (DATA_DIR / "cost_sources_v1.json").open(encoding="utf-8") as handle:
        sources = json.load(handle)

    items = []
    for row in _read_csv("cost_catalog_v1.csv"):
        items.append(
            CostItem(
                id=row["id"],
                actionIds=_parts(row["actionIds"]),
                pillar=row["pillar"],
                category=row["category"],
                name=row["name"],
                unit=row["unit"],
                quantityRule=row["quantityRule"],
                material=_band(row, "material"),
                laborHours=_band(row, "labor"),
                fixedCosts=_band(row, "fixed"),
                minimumCharge=_number(row["minimumCharge"], 1),
                contingencyLow=_number(row["contingencyLow"], 0),
                contingencyHigh=_number(row["contingencyHigh"], 0),
                included=_parts(row["included"]),
                excluded=_parts(row["excluded"]),
                fallbackInstalled=_band(row, "fallback"),
                sourceIds=_parts(row["sourceIds"]),
                active=row["active"].strip().lower() == "true",
            )
        )

    regions = []
    for row in _read_csv("cost_regions_v1.csv"):
        regions.append(
            RegionalFactor(
                id=row["id"],
                label=row["label"],
                states=_parts(row["states"]),
                metros=_parts(row["metros"]),
                materialMultiplier=_number(row["materialMultiplier"]),
                laborMultiplier=_number(row["laborMultiplier"]),
                reviewedAt=row["reviewedAt"],
                sourceIds=_parts(row["sourceIds"]),
            )
        )

    catalog = CostCatalog(
        version="cost-catalog-v1",
        reviewedAt="2026-11-28",
        sources=sources,
        items=items,
        regions=regions,
    )
    return catalog.model_dump_json()


def load_seed_catalog() -> CostCatalog:
    """Return a detached validated copy of the repository seed catalog."""
    return CostCatalog.model_validate_json(_serialized_seed())


def seed_catalog_payload() -> dict:
    return json.loads(_serialized_seed())

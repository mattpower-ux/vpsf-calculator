"""Bounded, data-only parser for reviewed cost-catalog uploads."""

from __future__ import annotations

import csv
import io
import json

from pydantic import ValidationError

from app.costs.schema import CostBand, CostCatalog, CostItem, RegionalFactor


MAX_UPLOAD_BYTES = 2_000_000


class CatalogUploadError(ValueError):
    pass


def _decode(value: bytes, label: str) -> str:
    if len(value) > MAX_UPLOAD_BYTES:
        raise CatalogUploadError(f"{label} exceeds {MAX_UPLOAD_BYTES} bytes")
    try:
        return value.decode("utf-8")
    except UnicodeDecodeError as error:
        raise CatalogUploadError(f"{label} must be UTF-8") from error


def _parts(value: str) -> list[str]:
    return [part.strip() for part in (value or "").split("|") if part.strip()]


def _number(value: str, default=None):
    text = (value or "").strip()
    return float(text) if text else default


def _band(row, prefix):
    values = [_number(row.get(f"{prefix}_{key}", "")) for key in ("low", "typical", "high")]
    if all(value is None for value in values):
        return None
    if any(value is None for value in values):
        raise CatalogUploadError(f"partial {prefix} band in {row.get('id', 'unknown row')}")
    return CostBand(low=values[0], typical=values[1], high=values[2])


def _rows(value: bytes, label: str):
    text = _decode(value, label)
    try:
        rows = list(csv.DictReader(io.StringIO(text)))
    except csv.Error as error:
        raise CatalogUploadError(f"invalid {label}") from error
    if not rows:
        raise CatalogUploadError(f"{label} has no data rows")
    return rows


def parse_catalog_upload(
    catalog_csv: bytes,
    regions_csv: bytes,
    sources_json: bytes,
    version: str = "cost-catalog-v1",
    reviewed_at: str = "2026-11-28",
) -> CostCatalog:
    try:
        sources = json.loads(_decode(sources_json, "sources JSON"))
        items = []
        for row in _rows(catalog_csv, "catalog CSV"):
            items.append(CostItem(
                id=row["id"], actionIds=_parts(row["actionIds"]), pillar=row["pillar"],
                category=row["category"], name=row["name"], unit=row["unit"],
                quantityRule=row["quantityRule"], material=_band(row, "material"),
                laborHours=_band(row, "labor"), fixedCosts=_band(row, "fixed"),
                minimumCharge=_number(row["minimumCharge"], 1),
                contingencyLow=_number(row["contingencyLow"], 0),
                contingencyHigh=_number(row["contingencyHigh"], 0),
                included=_parts(row["included"]), excluded=_parts(row["excluded"]),
                fallbackInstalled=_band(row, "fallback"), sourceIds=_parts(row["sourceIds"]),
                active=row["active"].strip().lower() == "true",
            ))
        regions = []
        for row in _rows(regions_csv, "regions CSV"):
            regions.append(RegionalFactor(
                id=row["id"], label=row["label"], states=_parts(row["states"]), metros=_parts(row["metros"]),
                materialMultiplier=_number(row["materialMultiplier"]), laborMultiplier=_number(row["laborMultiplier"]),
                reviewedAt=row["reviewedAt"], sourceIds=_parts(row["sourceIds"]),
            ))
        return CostCatalog(version=version, reviewedAt=reviewed_at, sources=sources, items=items, regions=regions)
    except (KeyError, TypeError, json.JSONDecodeError, ValidationError, ValueError) as error:
        if isinstance(error, CatalogUploadError):
            raise
        raise CatalogUploadError(f"invalid cost catalog upload: {error}") from error

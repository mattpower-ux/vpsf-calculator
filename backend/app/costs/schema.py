"""Strict public contracts for cost catalogs and estimate requests."""

from __future__ import annotations

import math
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator, model_validator

from app.costs.actions import ACTIVE_COST_ACTION_IDS
from app.schemas import PropertyInput


QUANTITY_RULES = frozenset(
    {
        "whole-home",
        "floor-area",
        "roof-area-proxy",
        "wall-area-proxy",
        "bathroom-fixtures",
        "openings-proxy",
        "hvac-capacity-proxy",
        "linear-feet-proxy",
        "device-count",
    }
)

CORRECTION_KEYS = frozenset(
    {
        "squareFeet",
        "roofArea",
        "wallArea",
        "bathroomFixtures",
        "openings",
        "hvacTons",
        "linearFeet",
        "deviceCount",
        "stories",
    }
)


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class CostBand(StrictModel):
    low: float = Field(gt=0)
    typical: float = Field(gt=0)
    high: float = Field(gt=0)

    @model_validator(mode="after")
    def ordered_and_finite(self):
        values = (self.low, self.typical, self.high)
        if not all(math.isfinite(value) for value in values):
            raise ValueError("cost bands must be finite")
        if not self.low <= self.typical <= self.high:
            raise ValueError("cost bands must satisfy low <= typical <= high")
        return self


class CostSource(StrictModel):
    id: str = Field(min_length=1, max_length=120)
    publisher: str = Field(min_length=1, max_length=200)
    title: str = Field(min_length=1, max_length=300)
    url: HttpUrl | None = None
    checksum: str | None = Field(default=None, min_length=64, max_length=64)
    relativePath: str | None = Field(default=None, max_length=300)
    publishedAt: str = Field(min_length=1, max_length=40)
    reviewedAt: str = Field(min_length=1, max_length=40)
    licensingNote: str = Field(min_length=1, max_length=500)

    @model_validator(mode="after")
    def has_retrievable_location(self):
        if self.url is None and not (self.checksum and self.relativePath):
            raise ValueError("cost source needs a public URL or a checksum-backed persistent path")
        return self


class CostItem(StrictModel):
    id: str = Field(min_length=1, max_length=120)
    actionIds: list[str] = Field(min_length=1, max_length=20)
    pillar: str = Field(min_length=1, max_length=80)
    category: str = Field(min_length=1, max_length=120)
    name: str = Field(min_length=1, max_length=200)
    unit: str = Field(min_length=1, max_length=80)
    quantityRule: str
    material: CostBand | None = None
    laborHours: CostBand | None = None
    fixedCosts: CostBand | None = None
    minimumCharge: float = Field(default=1, gt=0)
    contingencyLow: float = Field(default=0, ge=0, le=1)
    contingencyHigh: float = Field(default=0, ge=0, le=1)
    included: list[str] = Field(default_factory=list, max_length=50)
    excluded: list[str] = Field(default_factory=list, max_length=50)
    fallbackInstalled: CostBand | None = None
    sourceIds: list[str] = Field(min_length=1, max_length=30)
    active: bool = True

    @field_validator("quantityRule")
    @classmethod
    def known_quantity_rule(cls, value: str):
        if value not in QUANTITY_RULES:
            raise ValueError(f"unknown quantity rule: {value}")
        return value

    @field_validator("actionIds")
    @classmethod
    def known_action_ids(cls, values: list[str]):
        unknown = set(values) - ACTIVE_COST_ACTION_IDS
        if unknown:
            raise ValueError(f"unknown cost action ids: {sorted(unknown)}")
        if len(values) != len(set(values)):
            raise ValueError("duplicate action ids")
        return values

    @model_validator(mode="after")
    def usable_cost_basis(self):
        if self.contingencyLow > self.contingencyHigh:
            raise ValueError("contingencyLow must not exceed contingencyHigh")
        if self.fallbackInstalled is None and not any((self.material, self.laborHours, self.fixedCosts)):
            raise ValueError("item needs component costs or a fallback installed band")
        return self


class RegionalFactor(StrictModel):
    id: str = Field(min_length=1, max_length=120)
    label: str = Field(min_length=1, max_length=200)
    states: list[str] = Field(default_factory=list, max_length=60)
    metros: list[str] = Field(default_factory=list, max_length=100)
    materialMultiplier: float = Field(gt=0, le=5)
    laborMultiplier: float = Field(gt=0, le=5)
    reviewedAt: str = Field(min_length=1, max_length=40)
    sourceIds: list[str] = Field(min_length=1, max_length=30)


class CostCatalog(StrictModel):
    version: str = Field(min_length=1, max_length=80)
    reviewedAt: str = Field(min_length=1, max_length=40)
    currency: Literal["USD"] = "USD"
    laborRate: CostBand = Field(default_factory=lambda: CostBand(low=65, typical=75, high=95))
    laborRateSourceIds: list[str] = Field(default_factory=lambda: ["angi-remodeling"], min_length=1)
    status: Literal["draft", "published"] = "published"
    sources: list[CostSource] = Field(min_length=1)
    items: list[CostItem] = Field(min_length=1)
    regions: list[RegionalFactor] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_references_and_coverage(self):
        for values, label in ((self.sources, "source"), (self.items, "item"), (self.regions, "region")):
            ids = [value.id for value in values]
            if len(ids) != len(set(ids)):
                raise ValueError(f"duplicate {label} ids")
        source_ids = {source.id for source in self.sources}
        missing_labor_sources = set(self.laborRateSourceIds) - source_ids
        if missing_labor_sources:
            raise ValueError(f"labor rate references unknown sources: {sorted(missing_labor_sources)}")
        for item in self.items:
            missing = set(item.sourceIds) - source_ids
            if missing:
                raise ValueError(f"item {item.id} references unknown sources: {sorted(missing)}")
        for region in self.regions:
            missing = set(region.sourceIds) - source_ids
            if missing:
                raise ValueError(f"region {region.id} references unknown sources: {sorted(missing)}")
        if "us-national" not in {region.id for region in self.regions}:
            raise ValueError("catalog requires the us-national regional fallback")
        covered = {action for item in self.items if item.active for action in item.actionIds}
        missing_actions = ACTIVE_COST_ACTION_IDS - covered
        if missing_actions:
            raise ValueError(f"catalog is missing active cost actions: {sorted(missing_actions)}")
        return self


class EstimateRequest(StrictModel):
    home: PropertyInput
    actionIds: list[str] = Field(min_length=1, max_length=64)
    corrections: dict[str, float] = Field(default_factory=dict, max_length=64)

    @field_validator("actionIds")
    @classmethod
    def requested_actions_are_known(cls, values: list[str]):
        unknown = set(values) - ACTIVE_COST_ACTION_IDS
        if unknown:
            raise ValueError(f"unknown cost action ids: {sorted(unknown)}")
        return list(dict.fromkeys(values))

    @field_validator("corrections")
    @classmethod
    def corrections_are_safe(cls, values: dict[str, float]):
        unknown = set(values) - CORRECTION_KEYS
        if unknown:
            raise ValueError(f"unknown correction keys: {sorted(unknown)}")
        if any(not math.isfinite(value) or value <= 0 for value in values.values()):
            raise ValueError("corrections must be positive finite numbers")
        return values


class EstimateRegion(StrictModel):
    id: str
    label: str
    basis: str


class EstimateLine(StrictModel):
    actionId: str
    name: str
    installed: CostBand
    confidence: Literal["high", "medium", "preliminary"]
    confidenceReasons: list[str] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)
    questions: list[str] = Field(default_factory=list, max_length=2)
    assemblies: list["EstimateAssembly"] = Field(min_length=1)


class EstimateAssembly(StrictModel):
    itemId: str
    name: str
    installed: CostBand
    material: CostBand | None = None
    labor: CostBand | None = None
    fixed: CostBand | None = None
    quantity: float = Field(gt=0)
    unit: str
    quantityBasis: str
    included: list[str] = Field(default_factory=list)
    excluded: list[str] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)
    sources: list[CostSource] = Field(default_factory=list)


class EstimateResponse(StrictModel):
    catalogVersion: str
    estimatedAt: str
    region: EstimateRegion
    estimates: list[EstimateLine]
    total: CostBand

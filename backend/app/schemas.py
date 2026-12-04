from app.lead_schemas import LeadRequest, LeadResponse
from app.permitstack_schemas import PermitStackResponse
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints, model_validator
from app.certifications.schema import CertificateClaim


class WildfireRisk(BaseModel):
    source: str = "USFS Wildfire Risk to Communities"
    sourceUrl: str = "https://wildfirerisk.org/"
    datasetVersion: str = "wrc-2024"
    status: Literal["available", "no_data", "unavailable", "no_coordinates"] = "no_coordinates"
    level: Literal["Unknown", "Low", "Medium", "High", "Very High"] = "Unknown"
    nationalPercentile: float | None = Field(default=None, ge=0, le=100)
    areaName: str = ""
    areaId: str = ""
    areaType: Literal["community", "county"] | None = None
    boundaryVintage: str = ""
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    retrievedAt: str | None = None


class WalkabilityEvidence(BaseModel):
    source: str = "EPA National Walkability Index"
    sourceUrl: str = "https://geodata.epa.gov/arcgis/rest/services/OA/WalkabilityIndex/MapServer/0"
    status: Literal["available", "unverified"] = "unverified"
    value: float | None = Field(default=None, ge=1, le=20)
    blockGroup: str = ""
    latitude: float | None = None
    longitude: float | None = None
    retrievedAt: str | None = None


class WarrantyRecord(BaseModel):
    system: str = Field(min_length=1,max_length=80)
    status: Literal["active","expired","unknown"] = "unknown"
    remainingYears: float = Field(default=0,ge=0,le=100)
    coverage: Literal["parts-labor","workmanship","product","parts","performance","unknown"] = "unknown"
    transferability: Literal["verified","unknown","no"] = "unknown"
    proration: Literal["nonprorated","prorated","unknown"] = "unknown"
    documented: bool = False


class FieldProvenance(BaseModel):
    origin: Literal["user-confirmed", "imported", "inferred", "unknown", "demo-assumption"] = "unknown"
    source: str = Field(default="", max_length=300)
    date: str = Field(default="", max_length=40)


class PropertyInput(BaseModel):
    certifications: list[CertificateClaim] = Field(default_factory=list, max_length=20)
    toilets: Literal["Unknown", "Standard", "Low-flow", "WaterSense"] = "Unknown"
    bathroomFaucets: Literal["Unknown", "Standard", "Low-flow", "WaterSense"] = "Unknown"
    showerheads: Literal["Unknown", "Standard", "Low-flow", "WaterSense"] = "Unknown"
    roofFireRating: Literal["Unknown", "Class A"] = "Unknown"
    # Permit history is retained for review/archive only, never scoring input.
    permitEvidence: PermitStackResponse | None = None
    # Capture depth only: never a feature claim or scoring multiplier.
    analysisLevel: Literal["broad", "moderate", "inclusive"] = "moderate"
    demoScenario: str = ""
    siding: str = "Unknown"
    photoObservations: dict[Annotated[str, StringConstraints(max_length=80)], Annotated[str, StringConstraints(max_length=300, strict=True)]] = Field(default_factory=dict, max_length=32)
    provenance: dict[str, FieldProvenance] = Field(default_factory=dict)
    address: str = ""
    city: str = ""
    state: str = ""
    zip: str = ""
    parcelId: str = Field(default="", max_length=100, pattern=r"^[A-Za-z0-9 ./-]*$")
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    wildfire: WildfireRisk | None = None
    epaWalkability: WalkabilityEvidence | None = None
    squareFeet: str = ""
    yearBuilt: str = ""
    homeType: str = "Single Family Detached"
    unitCount: str = "Unknown"
    stories: str = "1"
    bedrooms: str = ""
    bathrooms: str = ""
    garage: str = ""
    lotSize: str = ""
    climateZone: str = ""
    occupancy: str = "Owner Occupied"
    hvac: str = "Unknown"
    hvacAge: str = "Unknown"
    heatingDistribution: str = "Unknown"
    heatingControls: str = "Unknown"
    hydronicSource: str = "Unknown"
    waterHeater: str = "Unknown"
    waterHeaterAge: str = "Unknown"
    roof: str = "Unknown"
    roofAge: str = "Unknown"
    windows: str = ""
    insulation: str = ""
    insulationAttic: str = ""
    solar: str = "None"
    hers: str = "Code-Minimum"
    evReady: str = "None"
    fortified: str = "None"
    flood: str = "Unknown"
    wildfireMitigation: str = "Unknown"
    temperatureProtection: str = "Unknown"
    windProtection: str = "Unknown"
    moisture: str = "Unknown"
    backup: str = "None"
    healthCert: str = "None"
    ventilation: str = "None / Unknown"
    materials: str = "Unknown"
    iaq: str = "None"
    daylighting: str = "Standard"
    carbonStrategy: str = "No Accounting"
    carbonConcrete: str = "Unknown"
    structure: str = "Unknown"
    waterStandard: str = "Code-Minimum"
    leak: str = "None"
    reuse: str = "None"
    irrigation: str = "Unknown"
    landscape: str = "Standard Landscaping"
    pietim: str = "30-35%"
    insurance: str = "None / Unknown"
    warranty: str = "Unknown"
    warrantyRecords: list[WarrantyRecord] = Field(default_factory=list,max_length=20)
    maintenance: str = "None"
    walkscore: str = "Unknown"
    transit: str = "None / Unknown"
    greenspace: str = "None / Unknown"
    amenities: str = "None"
    bike: str = "None / Unknown"
    sourceNote: str | None = None
    extraInputs: dict[str, object] = Field(default_factory=dict)

    @model_validator(mode="after")
    def normalize_heating(self):
        hydronic = "boiler" in self.hvac.lower() or self.hvac == "Hydronic Heating"
        if not hydronic:
            self.hydronicSource = "Unknown"
        elif self.hydronicSource in {"Ground-Source Heat Pump", "Air-to-Water Heat Pump"}:
            self.hvac = "Hydronic Heating"
        if self.heatingDistribution not in {"Hydronic Radiant", "Hydronic Radiators / Baseboards"}:
            self.heatingControls = "Unknown"
        return self


class ListingImportRequest(BaseModel):
    source: str = Field(pattern="^(mls|zillow|realtor|redfin)$")
    address: str | None = None
    listingId: str | None = None
    url: str | None = None


class GeocodeRequest(BaseModel):
    address: str


class GeocodeResponse(BaseModel):
    query: str
    normalizedAddress: str
    address: str = ""
    city: str = ""
    state: str = ""
    county: str = ""
    zip: str = ""
    latitude: float | None = None
    longitude: float | None = None
    confidence: str | None = None
    source: str = "mapbox"


class RiskEnrichmentRequest(BaseModel):
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    state: str = ""
    zip: str = ""
    county: str = ""


class RiskEnrichmentResponse(BaseModel):
    climateZone: str = "Unknown"
    flood: str = "Unknown"
    fema: dict | None = None
    wildfire: WildfireRisk = Field(default_factory=WildfireRisk)
    sourceNote: str = ""


class ScoreResponse(BaseModel):
    certificationEvidence: dict = Field(default_factory=dict)
    effectiveInput: dict = Field(default_factory=dict)
    analysisLevel: Literal["broad", "moderate", "inclusive"] = "moderate"
    scores: dict[str, int]
    total: int
    grade: str
    label: str
    meaning: str
    modelVersion: str
    explanations: dict[str, str] = Field(default_factory=dict)
    confidence: int = 60
    propertyId: int | None = None
    scoreRunId: int | None = None
    walkability: WalkabilityEvidence | None = None
    improvements: list[dict] = Field(default_factory=list)


class ProductAward(BaseModel):
    year: int
    sourceUrl: str
    sourceTitle: str


class ProductRecommendation(BaseModel):
    id: str
    brand: str
    product: str
    pillar: str
    category: str
    weight: str = "Standard"
    summary: str = ""
    imageUrl: str | None = None
    companyUrl: str | None = None
    awards: list[ProductAward] = Field(default_factory=list)
    imageCredit: str | None = None
    imageSourceUrl: str | None = None
    catalogVersion: str | None = None
    needTags: list[str] = Field(default_factory=list)
    pillars: list[str] = Field(default_factory=list)
    requirements: list[str] = Field(default_factory=list)
    verificationNotes: str = ""
    sourceUrl: str = ""
    reviewedAt: str = ""
    isSponsored: bool = False
    sponsorName: str = ""
    metadataRevision: int = 0


class ProductCatalogExport(BaseModel):
    schemaVersion: int = 1
    catalogVersion: str | None = None
    products: list[ProductRecommendation]


class EducationalContent(BaseModel):
    key: str
    title: str
    intro: str
    background: str = ""
    howItWorks: list[str] = Field(default_factory=list)
    sustainableAspects: list[str] = Field(default_factory=list)
    why: list[str] = Field(default_factory=list)
    verify: list[str] = Field(default_factory=list)
    vpsf: str
    source: str = "deepthink"
    sourceUrl: str | None = None


class EducationalContentUpsert(BaseModel):
    title: str
    intro: str
    background: str = ""
    howItWorks: list[str] = Field(default_factory=list)
    sustainableAspects: list[str] = Field(default_factory=list)
    why: list[str] = Field(default_factory=list)
    verify: list[str] = Field(default_factory=list)
    vpsf: str
    source: str = "deepthink"
    sourceUrl: str | None = None


class AdminSummary(BaseModel):
    properties: int
    scoreRuns: int
    products: int
    leads: int


class PropertyQueryCreate(BaseModel):
    sessionId: str
    address: str = ""
    city: str = ""
    state: str = ""
    zip: str = ""
    source: str = "address_scan"
    snapshot: dict = Field(default_factory=dict)


class PropertyQueryProgress(BaseModel):
    sessionId: str
    queryId: int | None = None
    screen: int
    screenLabel: str
    snapshot: dict = Field(default_factory=dict)
    vpsfScore: int | None = None
    scoreLabel: str | None = None
    scoreRunId: int | None = None
    leadName: str | None = None
    leadEmail: str | None = None
    leadProductId: str | None = None
    leadAction: str | None = None
    detailChanges: list[dict] = Field(default_factory=list)


class ProductClickCreate(BaseModel):
    sessionId: str
    queryId: int | None = None
    productId: str = ""
    productName: str = ""
    pillar: str = ""
    context: str = "product_listing"


class PropertyQueryResponse(BaseModel):
    id: int
    sessionId: str
    address: str
    city: str
    state: str
    zip: str
    addressKey: str = ""
    source: str
    maxScreen: int
    maxScreenLabel: str
    productClicks: int
    vpsfScore: int | None = None
    scoreLabel: str | None = None
    scoreRunId: int | None = None
    leadName: str | None = None
    leadEmail: str | None = None
    leadProductId: str | None = None
    leadAction: str | None = None
    latestSnapshot: dict
    createdAt: str
    updatedAt: str

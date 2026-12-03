from datetime import datetime, timezone

from sqlalchemy import false, Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import JSON

from app.db import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class AdminSessionRecord(Base):
    __tablename__ = "admin_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class AdminLoginAttemptRecord(Base):
    __tablename__ = "admin_login_attempts"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_key: Mapped[str] = mapped_column(String(128), index=True)
    attempted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ScoringModelRecord(Base):
    __tablename__ = "scoring_models"

    id: Mapped[int] = mapped_column(primary_key=True)
    version: Mapped[str] = mapped_column(String(80), unique=True)
    payload: Mapped[dict] = mapped_column(JSON)
    active: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CertificationLibraryRecord(Base):
    __tablename__ = "certification_libraries"
    version: Mapped[str] = mapped_column(String(80), primary_key=True)
    payload: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CertificationDraftRecord(Base):
    __tablename__ = "certification_drafts"
    id: Mapped[int] = mapped_column(primary_key=True)
    revision: Mapped[int] = mapped_column(Integer, default=1)
    payload: Mapped[dict] = mapped_column(JSON)


class ScoringDraftRecord(Base):
    __tablename__ = "scoring_drafts"

    id: Mapped[int] = mapped_column(primary_key=True)
    revision: Mapped[int] = mapped_column(Integer, default=1)
    payload: Mapped[dict] = mapped_column(JSON)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ScoringAuditRecord(Base):
    __tablename__ = "scoring_audit"

    id: Mapped[int] = mapped_column(primary_key=True)
    action: Mapped[str] = mapped_column(String(40))
    actor: Mapped[str] = mapped_column(String(120))
    revision: Mapped[int] = mapped_column(Integer)
    version: Mapped[str] = mapped_column(String(80))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CostCatalogRecord(Base):
    __tablename__ = "cost_catalogs"

    version: Mapped[str] = mapped_column(String(80), primary_key=True)
    payload: Mapped[dict] = mapped_column(JSON)
    active: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CostCatalogDraftRecord(Base):
    __tablename__ = "cost_catalog_drafts"

    id: Mapped[int] = mapped_column(primary_key=True)
    revision: Mapped[int] = mapped_column(Integer, default=1)
    payload: Mapped[dict] = mapped_column(JSON)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class CostCatalogAuditRecord(Base):
    __tablename__ = "cost_catalog_audit"

    id: Mapped[int] = mapped_column(primary_key=True)
    action: Mapped[str] = mapped_column(String(40))
    actor: Mapped[str] = mapped_column(String(120))
    revision: Mapped[int] = mapped_column(Integer, default=1)
    version: Mapped[str] = mapped_column(String(80))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CostEstimateAuditRecord(Base):
    __tablename__ = "cost_estimate_audit"

    id: Mapped[int] = mapped_column(primary_key=True)
    catalog_version: Mapped[str] = mapped_column(String(80), index=True)
    request_snapshot: Mapped[dict] = mapped_column(JSON)
    response_snapshot: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class WalkabilityCacheRecord(Base):
    __tablename__ = "walkability_cache"

    key: Mapped[str] = mapped_column(String(80), primary_key=True)
    evidence: Mapped[dict] = mapped_column(JSON)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class PropertyRecord(Base):
    __tablename__ = "properties"

    id: Mapped[int] = mapped_column(primary_key=True)
    address: Mapped[str] = mapped_column(String(255), default="")
    city: Mapped[str] = mapped_column(String(120), default="")
    state: Mapped[str] = mapped_column(String(40), default="")
    zip: Mapped[str] = mapped_column(String(20), default="")
    source: Mapped[str] = mapped_column(String(40), default="manual")
    source_identifier: Mapped[str | None] = mapped_column(String(255), nullable=True)
    input_snapshot: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    score_runs: Mapped[list["ScoreRunRecord"]] = relationship(back_populates="property", cascade="all, delete-orphan")
    documents: Mapped[list["SourceDocumentRecord"]] = relationship(back_populates="property", cascade="all, delete-orphan")


class ScoreRunRecord(Base):
    __tablename__ = "score_runs"

    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int | None] = mapped_column(ForeignKey("properties.id"), nullable=True)
    model_version: Mapped[str] = mapped_column(String(80))
    scores: Mapped[dict] = mapped_column(JSON, default=dict)
    total: Mapped[int] = mapped_column(Integer)
    grade: Mapped[str] = mapped_column(String(10))
    label: Mapped[str] = mapped_column(String(80))
    meaning: Mapped[str] = mapped_column(String(255))
    explanations: Mapped[dict] = mapped_column(JSON, default=dict)
    confidence: Mapped[int] = mapped_column(Integer, default=60)
    input_snapshot: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    property: Mapped[PropertyRecord | None] = relationship(back_populates="score_runs")


class SourceDocumentRecord(Base):
    __tablename__ = "source_documents"

    id: Mapped[int] = mapped_column(primary_key=True)
    property_id: Mapped[int | None] = mapped_column(ForeignKey("properties.id"), nullable=True)
    filename: Mapped[str] = mapped_column(String(255))
    content_type: Mapped[str] = mapped_column(String(120), default="")
    source_type: Mapped[str] = mapped_column(String(80), default="upload")
    storage_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    ocr_text: Mapped[str] = mapped_column(Text, default="")
    extracted_facts: Mapped[dict] = mapped_column(JSON, default=dict)
    confidence: Mapped[int] = mapped_column(Integer, default=0)
    review_status: Mapped[str] = mapped_column(String(40), default="needs_review")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    property: Mapped[PropertyRecord | None] = relationship(back_populates="documents")


class ProductRecord(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    brand: Mapped[str] = mapped_column(String(160))
    product: Mapped[str] = mapped_column(String(255))
    manufacturer: Mapped[str] = mapped_column(String(160), default="")
    pillar: Mapped[str] = mapped_column(String(80))
    category: Mapped[str] = mapped_column(String(120))
    tags: Mapped[list[str]] = mapped_column(JSON, default=list)
    weight: Mapped[str] = mapped_column(String(40), default="Standard")
    summary: Mapped[str] = mapped_column(Text, default="")
    technical_writeup: Mapped[str] = mapped_column(Text, default="")
    product_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    source_year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    source_issue: Mapped[str | None] = mapped_column(String(120), nullable=True)
    status: Mapped[str] = mapped_column(String(40), default="active")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class EducationalContentRecord(Base):
    __tablename__ = "educational_content"

    key: Mapped[str] = mapped_column(String(120), primary_key=True)
    title: Mapped[str] = mapped_column(String(255), default="")
    intro: Mapped[str] = mapped_column(Text, default="")
    background: Mapped[str] = mapped_column(Text, default="")
    how_it_works: Mapped[list[str]] = mapped_column(JSON, default=list)
    sustainable_aspects: Mapped[list[str]] = mapped_column(JSON, default=list)
    why: Mapped[list[str]] = mapped_column(JSON, default=list)
    verify: Mapped[list[str]] = mapped_column(JSON, default=list)
    vpsf: Mapped[str] = mapped_column(Text, default="")
    source: Mapped[str] = mapped_column(String(120), default="deepthink")
    source_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class WildfireRiskCacheRecord(Base):
    __tablename__ = "wildfire_risk_cache"

    key: Mapped[str] = mapped_column(String(120), primary_key=True)
    result: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ArticleCacheRecord(Base):
    __tablename__ = "article_cache"

    url: Mapped[str] = mapped_column(String(1000), primary_key=True)
    document: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class PropertyPhotoCandidateRecord(Base):
    __tablename__ = "property_photo_candidates"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    property_identity: Mapped[str] = mapped_column(String(500), index=True)
    provider: Mapped[str] = mapped_column(String(80))
    source_page_url: Mapped[str] = mapped_column(String(1000))
    remote_image_url: Mapped[str] = mapped_column(String(1000))
    photo_kind_hint: Mapped[str] = mapped_column(String(60), default="")
    width: Mapped[int | None] = mapped_column(Integer, nullable=True)
    height: Mapped[int | None] = mapped_column(Integer, nullable=True)
    match_confidence: Mapped[int] = mapped_column(Integer, default=0)
    match_evidence: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True)


class PropertyPhotoAssetRecord(Base):
    __tablename__ = "property_photo_assets"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), index=True)
    property_identity: Mapped[str] = mapped_column(String(500), index=True)
    category: Mapped[str] = mapped_column(String(80), default="")
    relative_path: Mapped[str] = mapped_column(String(255), unique=True)
    mime: Mapped[str] = mapped_column(String(40))
    byte_size: Mapped[int] = mapped_column(Integer)
    width: Mapped[int] = mapped_column(Integer)
    height: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    last_accessed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)


class LeadRecord(Base):
    __tablename__ = "leads"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    role: Mapped[str | None] = mapped_column(String(120), nullable=True)
    product_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    property_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    property_address: Mapped[str | None] = mapped_column(String(255), nullable=True)
    zip: Mapped[str | None] = mapped_column(String(20), nullable=True)
    action: Mapped[str] = mapped_column(String(120), default="Requested info")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    intent: Mapped[str | None] = mapped_column(String(30), nullable=True)
    timeline: Mapped[str | None] = mapped_column(String(30), nullable=True)
    scope: Mapped[str | None] = mapped_column(String(500), nullable=True)
    product_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    manufacturer: Mapped[str | None] = mapped_column(String(255), nullable=True)
    contact_consent: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    share_consent: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False, server_default=false())
    assessment_context: Mapped[dict] = mapped_column(JSON, default=dict, server_default="{}")
    status: Mapped[str] = mapped_column(String(30), default="new", server_default="new", index=True)
    admin_notes: Mapped[str] = mapped_column(Text, default="", server_default="")
    revision: Mapped[int] = mapped_column(Integer, default=1, server_default="1")
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=True)
    dedup_key: Mapped[str | None] = mapped_column(String(64), nullable=True, unique=True, index=True)


class ApiUsageRecord(Base):
    __tablename__ = "api_usage"

    id: Mapped[int] = mapped_column(primary_key=True)
    provider: Mapped[str] = mapped_column(String(80), index=True)
    period: Mapped[str] = mapped_column(String(7), index=True)
    count: Mapped[int] = mapped_column(Integer, default=0)
    limit_notified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class PropertyQueryRecord(Base):
    __tablename__ = "property_queries"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[str] = mapped_column(String(120), index=True)
    address: Mapped[str] = mapped_column(String(255), default="")
    city: Mapped[str] = mapped_column(String(120), default="")
    state: Mapped[str] = mapped_column(String(40), default="")
    zip: Mapped[str] = mapped_column(String(20), default="")
    address_key: Mapped[str] = mapped_column(String(500), default="", index=True)
    source: Mapped[str] = mapped_column(String(80), default="address_scan")
    max_screen: Mapped[int] = mapped_column(Integer, default=0)
    max_screen_label: Mapped[str] = mapped_column(String(120), default="Start")
    product_clicks: Mapped[int] = mapped_column(Integer, default=0)
    vpsf_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    score_label: Mapped[str | None] = mapped_column(String(80), nullable=True)
    score_run_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    lead_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    lead_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    lead_product_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    lead_action: Mapped[str | None] = mapped_column(String(120), nullable=True)
    latest_snapshot: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    product_events: Mapped[list["ProductClickRecord"]] = relationship(back_populates="query", cascade="all, delete-orphan")
    detail_events: Mapped[list["PropertyDetailArchiveRecord"]] = relationship(back_populates="query", cascade="all, delete-orphan")


class ProductClickRecord(Base):
    __tablename__ = "product_clicks"

    id: Mapped[int] = mapped_column(primary_key=True)
    query_id: Mapped[int | None] = mapped_column(ForeignKey("property_queries.id"), nullable=True)
    session_id: Mapped[str] = mapped_column(String(120), index=True)
    product_id: Mapped[str] = mapped_column(String(120), default="")
    product_name: Mapped[str] = mapped_column(String(255), default="")
    pillar: Mapped[str] = mapped_column(String(80), default="")
    click_context: Mapped[str] = mapped_column(String(80), default="product_listing")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    query: Mapped[PropertyQueryRecord | None] = relationship(back_populates="product_events")


class PropertyDetailArchiveRecord(Base):
    __tablename__ = "property_detail_archive"

    id: Mapped[int] = mapped_column(primary_key=True)
    query_id: Mapped[int | None] = mapped_column(ForeignKey("property_queries.id"), nullable=True)
    session_id: Mapped[str] = mapped_column(String(120), index=True)
    screen: Mapped[int] = mapped_column(Integer, default=0)
    screen_label: Mapped[str] = mapped_column(String(120), default="")
    field: Mapped[str] = mapped_column(String(120), default="")
    previous_value: Mapped[str] = mapped_column(Text, default="")
    new_value: Mapped[str] = mapped_column(Text, default="")
    snapshot: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    query: Mapped[PropertyQueryRecord | None] = relationship(back_populates="detail_events")


class ProductAdviceRecord(Base):
    __tablename__ = "product_advice"
    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    payload: Mapped[dict] = mapped_column(JSON, default=dict)
    revision: Mapped[int] = mapped_column(Integer, default=1)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class EcoTipRecord(Base):
    __tablename__ = "eco_tips"
    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    draft: Mapped[dict] = mapped_column(JSON, default=dict)
    published: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    history: Mapped[list] = mapped_column(JSON, default=list)
    revision: Mapped[int] = mapped_column(Integer, default=1)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class ProductCatalogSourceRecord(Base):
    __tablename__ = "product_catalog_sources"

    id: Mapped[int] = mapped_column(primary_key=True)
    version: Mapped[str] = mapped_column(String(120), unique=True)
    payload: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class ReportDeliveryRecord(Base):
    __tablename__ = "report_deliveries"
    id: Mapped[int] = mapped_column(primary_key=True)
    kind: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class AnalysisDraftRecord(Base):
    __tablename__ = "analysis_drafts"
    id: Mapped[int] = mapped_column(primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    home: Mapped[dict] = mapped_column(JSON)
    saved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

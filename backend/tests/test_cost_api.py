import logging

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.costs.schema import EstimateRequest
from app.costs.store import seed_cost_catalog
from app.db import Base
from app.models import CostEstimateAuditRecord
from app.routers import costs


@pytest.fixture
def engine(tmp_path):
    value = create_engine(f"sqlite:///{tmp_path / 'cost-api.db'}", connect_args={"check_same_thread": False})
    Base.metadata.create_all(value)
    with Session(value) as db:
        seed_cost_catalog(db)
    yield value
    value.dispose()


def _payload(**home):
    return {"home": home, "actionIds": ["hvac-replacement"], "corrections": {}}


def _call(engine, payload):
    with Session(engine) as db:
        return costs.cost_estimates(EstimateRequest.model_validate(payload), db)


def test_cost_estimate_api_returns_catalog_region_and_persists_sanitized_audit(engine):
    response = _call(engine, _payload(address="10 Private Lane", city="Orlando", state="FL", zip="32801", parcelId="private-parcel", squareFeet="1800"))
    body = response.model_dump(mode="json")
    assert body["catalogVersion"] == "cost-catalog-v1"
    assert body["region"]["id"] == "south"
    assert body["estimates"][0]["installed"]["low"] > 0
    with Session(engine) as db:
        audit = db.scalar(select(CostEstimateAuditRecord))
        assert audit.catalog_version == "cost-catalog-v1"
        assert audit.response_snapshot["region"]["id"] == "south"
        serialized = str(audit.request_snapshot)
        assert "10 Private Lane" not in serialized
        assert "32801" not in serialized
        assert "private-parcel" not in serialized
        assert audit.request_snapshot["propertyKey"]


def test_cost_estimate_api_validates_empty_unknown_and_malformed_requests():
    invalid = [
        {"home": {}, "actionIds": [], "corrections": {}},
        {"home": {}, "actionIds": ["made-up"], "corrections": {}},
        {"home": {}, "actionIds": ["roofing"], "corrections": {"roofArea": -1}},
    ]
    for payload in invalid:
        with pytest.raises(ValidationError):
            EstimateRequest.model_validate(payload)


def test_missing_location_returns_national_factor(engine):
    response = _call(engine, _payload())
    assert response.model_dump(mode="json")["region"] == {
        "id": "us-national",
        "label": "National planning factor",
        "basis": "No supported state or metro match",
    }


def test_audit_failure_does_not_suppress_valid_estimate(engine, monkeypatch, caplog):
    def fail(*_args, **_kwargs):
        raise RuntimeError("disk temporarily unavailable")

    monkeypatch.setattr(costs, "record_estimate_audit", fail)
    with caplog.at_level(logging.ERROR):
        response = _call(engine, _payload())
    assert response.total.low > 0
    assert "cost estimate audit write failed" in caplog.text.lower()


def test_router_exposes_post_cost_estimate_contract():
    route = next(route for route in costs.router.routes if route.path == "/api/cost-estimates")
    assert route.methods == {"POST"}

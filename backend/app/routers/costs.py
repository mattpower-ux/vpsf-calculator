"""Homeowner-facing remodeling planning estimates."""

import logging

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.costs.engine import estimate_costs
from app.costs.schema import EstimateRequest, EstimateResponse
from app.costs.store import load_active_catalog, record_estimate_audit
from app.db import get_db


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["cost estimates"])


@router.post("/cost-estimates", response_model=EstimateResponse)
def cost_estimates(payload: EstimateRequest, db: Session = Depends(get_db)) -> EstimateResponse:
    catalog = load_active_catalog(db)
    response = estimate_costs(payload, catalog)
    try:
        record_estimate_audit(db, payload, response)
    except Exception:
        db.rollback()
        logger.exception("Cost estimate audit write failed; returning calculated estimate")
    return response

"""Bounded, opt-in delivery of the PDF the visitor has chosen to print."""
import logging
import base64
from collections import deque
import hashlib
import smtplib
from threading import Lock
import time
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.routing import APIRoute
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.config import get_settings
from app.lead_schemas import LeadRequest
from app.notifications import send_email
from app.report_pdf import PrintModel, create_report_pdf

def record_delivery(kind, status):
    # Telemetry must never turn a successfully accepted email into a retry.
    from app.db import SessionLocal
    from app.models import ReportDeliveryRecord
    from sqlalchemy.exc import SQLAlchemyError
    try:
        with SessionLocal() as db:
            db.add(ReportDeliveryRecord(kind=kind, status=status))
            db.commit()
    except SQLAlchemyError:
        logging.getLogger(__name__).warning('Report delivery activity could not be recorded')

MAX_BODY = 250_000
_lock = Lock()

def rate_limit(request, key, maximum, window):
    now = time.monotonic()
    with _lock:
        limits = getattr(request.app.state, 'report_limits', None)
        if limits is None:
            limits = request.app.state.report_limits = {}
        for old in [k for k,v in limits.items() if v[-1] < now - 3600]:
            del limits[old]
        if key not in limits and len(limits) >= 4096:
            raise HTTPException(503, 'Please try again shortly.')
        stamps = limits.setdefault(key, deque())
        while stamps and stamps[0] <= now - window:
            stamps.popleft()
        if len(stamps) >= maximum:
            raise HTTPException(429, 'Too many report requests. Please try again later.', headers={'Retry-After':str(window), 'Cache-Control':'no-store'})
        stamps.append(now)

class ReportRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()
        async def bounded(request):
            rate_limit(request, 'ip:' + (request.client.host if request.client else 'unknown'), 5, 60)
            data = bytearray()
            async for chunk in request.stream():
                data.extend(chunk)
                if len(data) > MAX_BODY:
                    raise HTTPException(413, 'The report is too large to email.')
            request._body = bytes(data)
            return await handler(request)
        return bounded

router = APIRouter(prefix='/api/reports', tags=['reports'], route_class=ReportRoute)

@router.get('/status')
def report_status(response: Response):
    response.headers['Cache-Control'] = 'no-store'
    settings=get_settings()
    return {'emailConfigured':bool(settings.smtp_host and settings.alert_email_from)}

class ReportDelivery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: str = Field(min_length=3,max_length=254)
    kind: Literal['scorecard','full']
    model: PrintModel

    @field_validator('email')
    @classmethod
    def validate_email(cls,value):
        LeadRequest.single_line(value)
        return LeadRequest.valid_email(value.strip())

@router.post('/email')
def email_report(payload: ReportDelivery, request: Request, response: Response):
    response.headers['Cache-Control'] = 'no-store'
    digest = hashlib.sha256(payload.email.lower().encode()).hexdigest()
    rate_limit(request, 'recipient:' + digest, 5, 3600)
    settings = get_settings()
    if not settings.smtp_host or not settings.alert_email_from:
        record_delivery(payload.kind, 'unavailable')
        raise HTTPException(503, 'Report email is temporarily unavailable. Please try again later.')
    attachment = create_report_pdf(payload.model, payload.kind)
    label = 'full report' if payload.kind == 'full' else 'scorecard'
    try:
        sent = send_email(settings, recipient=payload.email, subject=f'Your VPSF {label}',
            body=f'Attached is the VPSF {label} requested through the calculator. You can save or print this PDF.\n\nThis assessment is based on supplied property details and is not a certification.\n\nVPSF - Value Per Square Foot',
            attachment=attachment, filename=f'vpsf-{payload.kind if payload.kind == "scorecard" else "full-report"}.pdf')
    except (OSError, smtplib.SMTPException):
        record_delivery(payload.kind, 'failed')
        raise HTTPException(502, 'We could not email your report. Please retry.') from None
    if not sent:
        record_delivery(payload.kind, 'failed')
        raise HTTPException(502, 'We could not email your report. Please retry.')
    record_delivery(payload.kind, 'accepted')
    return {'status':'sent', 'pdfBase64':base64.b64encode(attachment).decode('ascii')}

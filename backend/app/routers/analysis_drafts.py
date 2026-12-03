"""Property-only draft snapshots, protected by an unguessable recovery token."""
import hashlib
import json
import re
from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from fastapi.routing import APIRoute
from pydantic import BaseModel, ConfigDict, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db import get_db
from app.models import AnalysisDraftRecord, utc_now
from app.schemas import PropertyInput
from app.routers.reports import rate_limit

class DraftRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()
        async def bounded(request: Request):
            rate_limit(request, 'draft:' + (request.client.host if request.client else 'unknown'), 30, 60)
            data = bytearray()
            async for chunk in request.stream():
                data.extend(chunk)
                if len(data) > 70_000:
                    raise HTTPException(413, 'Draft is too large to save online.')
            request._body = bytes(data)
            response = await handler(request)
            response.headers['Cache-Control'] = 'no-store'
            return response
        return bounded

router = APIRouter(prefix='/api/analysis-draft', tags=['drafts'], route_class=DraftRoute)

def draft_key(authorization: str = Header(default='')):
    if not re.fullmatch(r'Bearer [a-f0-9]{64}', authorization):
        raise HTTPException(401, 'A valid private draft key is required.')
    return hashlib.sha256(authorization[7:].encode()).hexdigest()

class DraftPayload(BaseModel):
    model_config = ConfigDict(extra='forbid')
    home: dict

    @field_validator('home')
    @classmethod
    def property_only(cls, value):
        if not isinstance(value.get('address'), str) or not value['address'].strip():
            raise ValueError('A property address is required.')
        if value.get('analysisLevel') not in ('inclusive', 'moderate'):
            raise ValueError('Start an analysis before saving.')
        # Do not store owner/contact fields or uploaded files. Preserve raw property
        # answers (including unknowns); scoring normalization must not alter a draft.
        allowed = set(PropertyInput.model_fields)
        home = {key: item for key, item in value.items() if key in allowed}
        if len(json.dumps(home, allow_nan=False).encode()) > 65_536:
            raise ValueError('Draft is too large.')
        def bounded(item, depth=0):
            if depth > 12: raise ValueError('Draft is too deeply nested.')
            if isinstance(item, str) and ('data:' in item.lower() or 'blob:' in item.lower()):
                raise ValueError('Uploaded files cannot be saved in a draft.')
            if isinstance(item, dict):
                for key, child in item.items():
                    if key in ('__proto__', 'constructor', 'prototype'): raise ValueError('Invalid field.')
                    bounded(child, depth + 1)
            elif isinstance(item, list):
                for child in item: bounded(child, depth + 1)
        bounded(home)
        return home

def snapshot(record):
    date = record.saved_at
    if date.tzinfo is None:
        from datetime import timezone
        date = date.replace(tzinfo=timezone.utc)
    return {'version': 1, 'savedAt': date.isoformat(timespec='milliseconds').replace('+00:00','Z'), 'home': record.home}

@router.put('')
def save(payload: DraftPayload, key: str = Depends(draft_key), db: Session = Depends(get_db)):
    record = db.scalar(select(AnalysisDraftRecord).where(AnalysisDraftRecord.token_hash == key))
    if record is None:
        record = AnalysisDraftRecord(token_hash=key)
        db.add(record)
    record.home = payload.home
    record.saved_at = utc_now()
    try: db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, 'Another save is in progress. Please retry.')
    return snapshot(record)

@router.get('')
def load(key: str = Depends(draft_key), db: Session = Depends(get_db)):
    record = db.scalar(select(AnalysisDraftRecord).where(AnalysisDraftRecord.token_hash == key))
    if record is None: raise HTTPException(404, 'This online draft is no longer available.')
    return snapshot(record)

@router.delete('', status_code=204)
def delete(key: str = Depends(draft_key), db: Session = Depends(get_db)):
    record = db.scalar(select(AnalysisDraftRecord).where(AnalysisDraftRecord.token_hash == key))
    if record is not None:
        db.delete(record)
        db.commit()
    return Response(status_code=204, headers={'Cache-Control':'no-store'})

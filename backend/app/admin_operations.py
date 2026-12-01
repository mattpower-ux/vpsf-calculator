"""Stored admin activity. These routes never invoke AI providers."""
from typing import Literal
from uuid import uuid4
from fastapi import APIRouter, Depends, Response
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select, func, union
from sqlalchemy.orm import Session
from app.admin_auth import require_admin_session
from app.db import get_db
from app.models import PropertyQueryRecord, ProductClickRecord, ScoreRunRecord, LeadRecord, ProductRecord, ReportDeliveryRecord, utc_now
from app.config import get_settings
from app.scoring.store import load_published
from app.repositories import list_products

router=APIRouter(dependencies=[Depends(require_admin_session)])

@router.get('/overview')
def overview(response: Response, db: Session=Depends(get_db)):
    response.headers['Cache-Control']='no-store'
    def count(model): return db.scalar(select(func.count()).select_from(model)) or 0
    sessions=union(select(PropertyQueryRecord.session_id).where(PropertyQueryRecord.session_id!=''), select(ProductClickRecord.session_id).where(ProductClickRecord.session_id!='')).subquery()
    return {'queries':count(PropertyQueryRecord),'productClicks':count(ProductClickRecord),
        'scoreRuns':count(ScoreRunRecord),'leads':count(LeadRecord),'products':count(ProductRecord),
        'sessions':db.scalar(select(func.count()).select_from(sessions)) or 0,
        'averageScore':db.scalar(select(func.avg(ScoreRunRecord.total))),
        'generatedAt':utc_now().isoformat(), 'scope':'All stored records, including demo and test activity'}

@router.get('/system-status')
def system_status(response: Response, db: Session=Depends(get_db)):
    response.headers['Cache-Control']='no-store'
    model=load_published(db); settings=get_settings()
    return {'modelVersion':model.version,'certificationLibraryVersion':model.certificationLibraryVersion,
            'emailConfigured':bool(settings.smtp_host and settings.alert_email_from)}

@router.get('/report-deliveries')
def deliveries(response: Response, db: Session=Depends(get_db)):
    response.headers['Cache-Control']='no-store'
    records=db.scalars(select(ReportDeliveryRecord).order_by(ReportDeliveryRecord.id.desc()).limit(100)).all()
    return [{'id':r.id,'kind':r.kind,'status':r.status,'createdAt':r.created_at.isoformat()} for r in records]

class NewProduct(BaseModel):
    model_config=ConfigDict(extra='forbid',str_strip_whitespace=True)
    brand:str=Field(min_length=1,max_length=160)
    product:str=Field(min_length=1,max_length=255)
    pillar:Literal['Energy','Water','Health','Resilience','Carbon','Financial','Community']
    category:str=Field(min_length=1,max_length=120)
    summary:str=Field(default='',max_length=4000)

@router.post('/products',status_code=201)
def create_product(payload:NewProduct, db:Session=Depends(get_db)):
    record=ProductRecord(id='custom-'+uuid4().hex,brand=payload.brand,manufacturer=payload.brand,
        product=payload.product,pillar=payload.pillar,category=payload.category,summary=payload.summary,weight='Hidden')
    db.add(record);db.commit()
    return next(p for p in list_products(db) if p.id==record.id)

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker
from app.db import Base
from app.models import ReportDeliveryRecord
from app.routers.reports import record_delivery


def test_delivery_activity_stores_only_kind_status_and_time(monkeypatch):
    engine=create_engine('sqlite://')
    Base.metadata.create_all(engine)
    monkeypatch.setattr('app.db.SessionLocal',sessionmaker(bind=engine))
    record_delivery('full','accepted')
    record_delivery('scorecard','failed')
    with Session(engine) as db:
        rows=db.scalars(select(ReportDeliveryRecord).order_by(ReportDeliveryRecord.id)).all()
        assert [(r.kind,r.status) for r in rows]==[('full','accepted'),('scorecard','failed')]
        assert rows[0].created_at
    assert set(ReportDeliveryRecord.__table__.columns.keys())=={'id','kind','status','created_at'}
    engine.dispose()


def test_activity_storage_failure_does_not_request_duplicate_email(monkeypatch):
    from sqlalchemy.exc import OperationalError
    def fail(): raise OperationalError('unavailable',{},None)
    monkeypatch.setattr('app.db.SessionLocal',fail)
    record_delivery('full','accepted')

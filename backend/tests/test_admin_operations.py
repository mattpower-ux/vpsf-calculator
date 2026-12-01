from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from app.db import Base, get_db
from app.admin_auth import require_admin_session
from app.models import PropertyQueryRecord, ProductClickRecord
from app.routers.admin import router


def test_overview_counts_saved_activity_and_product_creation_is_hidden():
    engine=create_engine('sqlite://',connect_args={'check_same_thread':False},poolclass=StaticPool)
    Base.metadata.create_all(engine)
    app=FastAPI(); app.include_router(router)
    def session():
        with Session(engine) as db: yield db
    app.dependency_overrides[get_db]=session
    app.dependency_overrides[require_admin_session]=lambda: None
    with Session(engine) as db:
        db.add(PropertyQueryRecord(session_id='private-session',address='Test',max_screen=30,vpsf_score=0))
        db.add(ProductClickRecord(session_id='private-session',product_id='x',product_name='Test product'))
        db.commit()
    with TestClient(app) as client:
        response=client.get('/api/admin/overview')
        assert response.status_code==200
        data=response.json()
        assert data['queries']==1 and data['productClicks']==1 and data['sessions']==1
        assert 'private-session' not in response.text
        product=client.post('/api/admin/products',json={'brand':'New brand','product':'New pump','pillar':'Energy','category':'Heat pumps','summary':'Example'})
        assert product.status_code==201
        assert product.json()['weight']=='Hidden'
        assert client.post('/api/admin/products',json={'brand':'','product':'New pump','pillar':'Fake','category':'Heat pumps'}).status_code==422
    engine.dispose()


def test_new_operations_require_authentication():
    app=FastAPI(); app.include_router(router)
    with TestClient(app) as client:
        assert client.get('/api/admin/overview').status_code==401
        assert client.get('/api/admin/report-deliveries').status_code==401

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from app.db import get_db
from app.models import AnalysisDraftRecord
from app.routers.analysis_drafts import router

@pytest.fixture
def client():
    engine=create_engine('sqlite://',connect_args={'check_same_thread':False},poolclass=StaticPool)
    AnalysisDraftRecord.__table__.create(engine)
    app=FastAPI();app.include_router(router)
    def db():
        with Session(engine) as session: yield session
    app.dependency_overrides[get_db]=db
    with TestClient(app) as c: yield c,engine
    engine.dispose()
A={'Authorization':'Bearer '+'a'*64}
B={'Authorization':'Bearer '+'b'*64}
HOME={'address':'12 Test Lane','analysisLevel':'inclusive','hvacAge':'6-10 years','waterHeaterAge':'1-5 years','ownerName':'Private','email':'private@example.com'}
def test_roundtrip_and_isolation(client):
    c,engine=client
    assert c.get('/api/analysis-draft').status_code==401
    assert c.put('/api/analysis-draft',json={'home':HOME}).status_code==401
    saved=c.put('/api/analysis-draft',json={'home':HOME},headers=A)
    assert saved.status_code==200
    assert saved.headers['cache-control']=='no-store'
    assert 'ownerName' not in saved.json()['home'] and 'email' not in saved.json()['home']
    assert c.get('/api/analysis-draft',headers=B).status_code==404
    assert c.get('/api/analysis-draft',headers=A).json()['home']['hvacAge']=='6-10 years'
    c.put('/api/analysis-draft',json={'home':{**HOME,'hvacAge':'16+ years'}},headers=A)
    with Session(engine) as db:
        rows=db.scalars(select(AnalysisDraftRecord)).all()
        assert len(rows)==1 and rows[0].token_hash!='a'*64
    assert c.get('/api/analysis-draft',headers=A).json()['home']['hvacAge']=='16+ years'
    assert c.delete('/api/analysis-draft',headers=B).status_code==204
    assert c.get('/api/analysis-draft',headers=A).status_code==200
    assert c.delete('/api/analysis-draft',headers=A).status_code==204
    assert c.get('/api/analysis-draft',headers=A).status_code==404
@pytest.mark.parametrize('home',[{}, {**HOME,'address':''},{**HOME,'analysisLevel':'broad'}, {**HOME,'sourceNote':'data:image/png;base64,abc'}])
def test_invalid(client,home):
    assert client[0].put('/api/analysis-draft',json={'home':home},headers=A).status_code==422
def test_size(client):
    assert client[0].put('/api/analysis-draft',json={'home':{**HOME,'sourceNote':'x'*71000}},headers=A).status_code==413

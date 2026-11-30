import base64
from io import BytesIO
from email import policy
from email.parser import BytesParser

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.config import get_settings

client = TestClient(app)

def payload(**updates):
    return dict(email='reader@example.com', kind='scorecard', model={'address':'12 Test Lane','scores':[{'key':key,'value':value} for key,value in [('energy',50),('water',20),('health',40),('resilience',20),('carbon',30),('financial',40),('community',0)]]}, **updates)

@pytest.fixture(autouse=True)
def setup(monkeypatch):
    app.state.report_limits = {}
    settings = get_settings()
    monkeypatch.setattr(settings,'smtp_host','smtp.example.com')
    monkeypatch.setattr(settings,'alert_email_from','reports@example.com')

def test_delivery_attaches_pdf_to_requested_recipient(monkeypatch):
    sent = []
    class SMTP:
        def __init__(self,*a,**kw): pass
        def __enter__(self): return self
        def __exit__(self,*a): pass
        def starttls(self,**kw): pass
        def login(self,*a): pass
        def send_message(self,message): sent.append(BytesParser(policy=policy.default).parsebytes(message.as_bytes())); return {}
    monkeypatch.setattr('smtplib.SMTP',SMTP)
    response = client.post('/api/reports/email',json=payload())
    assert response.status_code == 200
    assert response.json()['status'] == 'sent'
    assert sent[0]['To'] == 'reader@example.com'
    attachment = list(sent[0].iter_attachments())[0]
    assert attachment.get_filename() == 'vpsf-scorecard.pdf'
    assert attachment.get_payload(decode=True).startswith(b'%PDF-')
    assert attachment.get_payload(decode=True) == base64.b64decode(response.json()['pdfBase64'])

@pytest.mark.parametrize('email',['','invalid','x@example.com\r\nBcc: other@example.com'])
def test_email_required_and_header_injection_rejected(email):
    body = payload(); body['email'] = email
    assert client.post('/api/reports/email',json=body).status_code == 422

def test_invalid_pdf_rejected():
    body = payload(); body['pdfBase64'] = base64.b64encode(b'not a PDF').decode()
    assert client.post('/api/reports/email',json=body).status_code == 422

def test_server_rejects_missing_or_impossible_pillar_scores():
    body=payload(); body['model']['scores'][0]['value']=999
    assert client.post('/api/reports/email',json=body).status_code == 422

def test_server_template_preserves_scores_and_escapes_markup():
    from app.report_pdf import PrintModel, create_report_pdf
    from pypdf import PdfReader
    model=PrintModel.model_validate({**payload()['model'],'address':'1200 Main Street <b>test</b>'})
    pdf=PdfReader(BytesIO(create_report_pdf(model,'scorecard')))
    text=''.join(page.extract_text() for page in pdf.pages)
    assert len(pdf.pages)==1
    assert '1200 Main Street <b>test</b>' in text
    assert '200' in text and 'VPSF' in text

def test_full_report_preserves_unicode_and_last_recommendation_across_pages():
    from app.report_pdf import PrintModel, create_report_pdf
    from pypdf import PdfReader
    model=PrintModel.model_validate({**payload()['model'], 'findings':[{'name':'Carbon','fields':[{'label':'What is the home’s primary structural material?','value':'Wood','status':'reported'}]}], 'recommendations':[{'title':f'Recommendation {i}','copy':'Confirm the existing equipment and review compatibility. '*8} for i in range(30)]})
    pdf=PdfReader(BytesIO(create_report_pdf(model,'full')))
    text=''.join(page.extract_text() for page in pdf.pages)
    assert len(pdf.pages)>3
    assert 'Recommendation 29' in text
    assert 'home’s primary' in text

def test_readiness_does_not_send_or_expose_secrets():
    response=client.get('/api/reports/status')
    assert response.json()=={'emailConfigured':True}

def test_missing_smtp_never_claims_delivery(monkeypatch):
    monkeypatch.setattr(get_settings(),'smtp_host','')
    assert client.post('/api/reports/email',json=payload()).status_code == 503

def test_smtp_failure_is_retryable(monkeypatch):
    def fail(*args,**kwargs): raise OSError('provider details must stay private')
    monkeypatch.setattr('smtplib.SMTP',fail)
    response = client.post('/api/reports/email',json=payload())
    assert response.status_code == 502
    assert 'provider details' not in response.text

def test_submission_rate_is_bounded(monkeypatch):
    monkeypatch.setattr(get_settings(),'smtp_host','')
    responses = [client.post('/api/reports/email',json=payload()) for _ in range(6)]
    assert responses[-1].status_code == 429

from app.main import default_cors_origins


def test_custom_frontend_domain_can_call_certification_api():
    assert "https://app.valuepersquarefoot.com" in default_cors_origins

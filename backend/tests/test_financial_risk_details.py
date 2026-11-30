from app.schemas import PropertyInput
from app.scoring.engine import score_home
from app.scoring.catalog import evaluate_model
from app.scoring.seed import seed_model_v1


def financial(**overrides):
    payload={"pietim":"30-35%", "insurance":"None / Unknown", "warranty":"Unknown", **overrides}
    return score_home(PropertyInput(**payload))["financial"]


def test_insurance_documentation_gets_partial_credit_and_verified_discount_gets_full_credit():
    baseline=financial()
    assert financial(insurance="Wind-mitigation inspection documents qualifying features") == baseline + 8
    assert financial(insurance="Verified insurer discount") == baseline + 15


def test_detailed_warranty_records_override_legacy_warranty_label():
    records=[{"system":"Roof","status":"active","remainingYears":12,"coverage":"parts-labor","transferability":"verified","proration":"nonprorated","documented":True}]
    assert financial(warranty="Long-Term Warranties", warrantyRecords=records) == financial() + 5


def test_expired_or_nontransferable_warranty_has_no_buyer_value():
    records=[{"system":"HVAC","status":"active","remainingYears":8,"coverage":"parts-labor","transferability":"no","proration":"nonprorated","documented":True}]
    assert financial(warrantyRecords=records) == financial()


def test_published_scoring_model_uses_detailed_warranty_records():
    records=[{"system":"Roof","status":"active","remainingYears":12,"coverage":"parts-labor","transferability":"verified","proration":"nonprorated","documented":True}]
    home=PropertyInput(pietim="30-35%", warranty="2 active warranties", warrantyRecords=records)
    assert evaluate_model(home,seed_model_v1())["financial"] == 45


def test_half_points_round_up_like_the_browser_preview():
    records=[{"system":"Roof","status":"active","remainingYears":12,"coverage":"parts-labor","transferability":"verified","proration":"prorated","documented":True}]
    assert financial(warrantyRecords=records) == financial() + 3


def test_published_model_without_new_insurance_factor_still_awards_inspection_credit():
    model=seed_model_v1()
    model.factors=[factor for factor in model.factors if factor.id != "insurance_inspection"]
    home=PropertyInput(pietim="30-35%", insurance="Wind-mitigation inspection documents qualifying features")
    assert evaluate_model(home,model)["financial"] == 48

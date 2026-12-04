import pytest
from app.schemas import PropertyInput
from app.scoring.seed import seed_model_v1
from app.scoring.catalog import evaluate_model, ScoreModel
from app.scoring.insulation import with_insulation


@pytest.mark.parametrize('attic,walls,bonus', [
    ('', '', 0), ('None', 'Unknown', 0), ('R-13', 'R-13', 0),
    ('R-34 plus', 'Unknown', 10), ('None', 'R-19', 5),
    ('None', 'Greater than R-19', 10), ('R-34 plus', 'R-19', 15),
    ('R-34 plus', 'Greater than R-19', 20),
    ('', 'R-19 Walls / R-38 Attic', 0),
    ('', 'ENERGY STAR thermal enclosure verified', 0),
])
def test_explicit_insulation_bonuses(attic, walls, bonus):
    model = with_insulation(seed_model_v1())
    baseline = evaluate_model(PropertyInput(), model)['energy']
    home = PropertyInput(insulationAttic=attic, insulation=walls)
    assert evaluate_model(home, model)['energy'] == baseline + bonus


def test_insulation_cap_and_idempotent_admin_upgrade():
    model = with_insulation(seed_model_v1())
    ScoreModel.model_validate(model.model_dump())
    home = PropertyInput(hers='<= 0', solar='Solar PV + Battery', hvac='Heat Pump (Electric)', evReady='EV Ready', insulationAttic='R-34 plus', insulation='Greater than R-19')
    assert evaluate_model(home, model)['energy'] == 200
    factor = next(f for f in model.factors if f.id == 'attic_insulation')
    factor.active = False
    factor.options['R-34 plus'] = 7
    again = with_insulation(model)
    assert again.model_dump() == model.model_dump()


def test_deployment_upgrades_published_model_without_rewriting_history_or_draft():
    from sqlalchemy import create_engine, select
    from sqlalchemy.orm import Session
    from app.db import Base
    from app.models import ScoringModelRecord
    from app.scoring.store import seed_published, load_published, load_or_create_draft
    engine = create_engine('sqlite:///:memory:')
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        old = seed_model_v1()
        old.factors[0].options['Code-Minimum'] = 43
        db.add(ScoringModelRecord(version=old.version, payload=old.model_dump(), active=True))
        db.commit()
        draft, revision = load_or_create_draft(db)
        seed_published(db)
        published = load_published(db)
        assert published.factors[0].options['Code-Minimum'] == 43
        assert {'attic_insulation', 'wall_insulation'} <= {f.id for f in published.factors}
        assert load_or_create_draft(db)[0].model_dump() == draft.model_dump()
        historic = db.scalar(select(ScoringModelRecord).where(ScoringModelRecord.version == old.version))
        assert historic.payload == old.model_dump()
        seed_published(db)
        assert load_published(db).model_dump() == published.model_dump()


def test_online_draft_keeps_both_insulation_answers():
    from app.routers.analysis_drafts import DraftPayload
    home = dict(address='123 Insulation Test Lane', analysisLevel='inclusive',
                insulationAttic='R-34 plus', insulation='Greater than R-19')
    assert DraftPayload(home=home).home == home

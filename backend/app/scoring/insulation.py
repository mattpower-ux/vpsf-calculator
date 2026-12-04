"""Explicit attic and wall R-value bonuses; legacy descriptions earn no credit."""
from app.scoring.catalog import Factor, ScoreModel

INSULATION_SUFFIX = '-insulation-r-values-v1'


def with_insulation(model: ScoreModel) -> ScoreModel:
    model = model.model_copy(deep=True)
    existing = {factor.id for factor in model.factors}
    for factor in [
        Factor(id='attic_insulation', label='Insulation-Attic', pillar='energy',
               field='insulationAttic', mode='lookup', default=0,
               options={'None': 0, 'R-13': 0, 'R-34 plus': 10}),
        Factor(id='wall_insulation', label='Insulation-Walls', pillar='energy',
               field='insulation', mode='lookup', default=0,
               options={'Unknown': 0, 'R-13': 0, 'R-19': 5, 'Greater than R-19': 10}),
    ]:
        if factor.id not in existing:
            model.factors.append(factor)
    if not model.version.endswith(INSULATION_SUFFIX):
        model.version += INSULATION_SUFFIX
    return model

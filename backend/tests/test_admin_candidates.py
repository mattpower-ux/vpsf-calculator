from app.certifications import get_reference_library
from app.scoring.candidates import candidates_for_library


def test_supported_certifications_are_not_offered_as_missing_inputs():
    library = get_reference_library()
    names = {item['name'] for item in candidates_for_library(library)}
    assert 'ENERGY STAR Certified Home' not in names
    assert 'LEED Residential' not in names
    assert 'Pearl Certification' in names


def test_candidates_follow_library_coverage_without_changing_shared_list():
    library = get_reference_library()
    library.programs = [p for p in library.programs if p.id != 'energy-star-homes']
    assert any(item['name'] == 'ENERGY STAR Certified Home' for item in candidates_for_library(library))
    assert not any(item['name'] == 'ENERGY STAR Certified Home' for item in candidates_for_library(get_reference_library()))

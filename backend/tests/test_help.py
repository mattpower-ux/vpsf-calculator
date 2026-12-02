from app.help_guide import faq_entries, guide_entries, search_guide
from app.main import app


def get_help_response(path, **kwargs):
    import asyncio
    import httpx

    async def request():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
            return await client.get(path, **kwargs)

    return asyncio.run(request())


def test_help_guide_preserves_original_faqs_and_adds_certification_help():
    assert len(faq_entries()) >= 6
    assert len(guide_entries()) >= 12
    assert faq_entries()[0]["question"] == "What is Value Per Square Foot?"
    assert faq_entries()[1]["question"] == "How does the VPSF calculator work?"
    assert faq_entries()[4]["question"] == "Do you guarantee performance increases?"
    assert "saved-property" not in {entry["id"] for entry in guide_entries()}
    products = faq_entries()[2]
    assert "best products" in products["question"].lower()
    assert products["screen"] == 7
    assert all(topic["body"] for topic in guide_entries())
    pillars = next(topic for topic in guide_entries() if topic["id"] == "seven-pillars")
    assert [section["heading"] for section in pillars["sections"][:7]] == [
        "Energy", "Water", "Health", "Resilience", "Carbon & Materials", "Financial Risk", "Community & Mobility"
    ]
    assert "general definitions" in pillars["sections"][-1]["text"]
    assert "My Scores" in pillars["sections"][-1]["text"]
    assert get_help_response("/api/help/search", params={"q": ""}).json() == {"results": []}


def test_help_search_ranks_relevant_guide_answers():
    assert search_guide("How does the calculator work?")[0]["id"] == "calculator-workflow"
    assert "saved-property" not in {entry["id"] for entry in search_guide("saved property rescanning API pull")}
    assert search_guide("guarantee performance increases")[0]["id"] == "performance-guarantee"
    assert search_guide("") == []


def test_help_search_indexes_scannable_point_text():
    assert search_guide("recheck")[0]["id"] == "recommendations"


def test_help_explains_automatic_and_homeowner_photo_storage():
    entries = {entry['id']: entry for entry in guide_entries()}
    content = str(entries['evidence-and-documents']) + str(entries['privacy-and-limitations'])
    for term in ['transiently', 'not saved', '365 days', 'capability', 'not a share link',
                 'take priority', 'photo quantity adds no points']:
        assert term.lower() in content.lower()


def test_help_api_exposes_certification_faq_and_separate_manual_chapter():
    response = get_help_response("/api/help/guide")
    assert response.status_code == 200
    guide = response.json()
    assert any(entry["id"] == "certification-scoring" for entry in guide["faqs"])
    chapter = next(entry for entry in guide["topics"] if entry["id"] == "certification-evidence")
    assert not chapter.get("faq")
    assert chapter["screen"] == 3
    assert "exact edition" in str(chapter).lower()
    assert "scorecard" in str(chapter).lower()


def test_help_api_search_discovers_current_workflow_and_certification_limits():
    cases = [
        ("home analysis", "analysis-levels", ["one analysis", "Start Analysis"]),
        ("PermitStack", "address-and-records", ["completed work", "equipment age"]),
        ("Upload Documents Photos", "evidence-and-documents", ["Home photos", "review", "Read documents"]),
        ("certification points", "certification-scoring", ["missing", "ordinary", "blanket"]),
        ("LEED NGBS scorecard", "certification-evidence", ["optional", "scorecard"]),
        ("WaterSense fixtures", "certification-mappings", ["v2", "toilets", "showerheads"]),
        ("explicit correction", "certification-corrections", ["No/None", "replaced"]),
        ("historical reports", "historical-reports", ["unchanged"]),
        ("manufacturer inquiries", "manufacturer-inquiries", ["administrator", "not automatically sent"]),
    ]
    for query, expected, terms in cases:
        response = get_help_response("/api/help/search", params={"q": query})
        assert response.status_code == 200
        results = response.json()["results"]
        entry = next((entry for entry in results if entry["id"] == expected), None)
        assert entry is not None, query
        content = " ".join([entry["body"], *[f"{section['heading']} {section['text']}" for section in entry["sections"]]])
        for term in terms:
            assert term.lower() in content.lower(), (query, term)


def test_program_catalog_search_covers_all_eight_families_without_promising_scores():
    for program in ["WaterSense", "ENERGY STAR", "Indoor AirPlus", "LEED", "NGBS", "Phius", "Passive House Institute", "FORTIFIED", "Wildfire Prepared Home"]:
        results = search_guide(program)
        catalog = next((entry for entry in results if entry["id"] == "certification-programs"), None)
        assert catalog is not None, program
        assert "not automatic scoring" in catalog["body"].lower()


def test_help_archive_search_explains_local_history_and_existing_navigation():
    guide = get_help_response("/api/help/guide").json()
    assert len([entry for entry in guide["topics"] if not entry.get("faq")]) >= 26
    for query in ["ARCHIVE", "saved evaluations", "download PDF", "product recommendations", "unsaved searches"]:
        response = get_help_response("/api/help/search", params={"q": query})
        assert response.status_code == 200
        entry = next(item for item in response.json()["results"] if item["id"] == "historical-reports")
        assert entry["screen"] == 31
        content = " ".join([entry["body"], *[s["text"] for s in entry["sections"]]]).lower()
        for term in ["my scores", "automatically", "last 50", "completed evaluations", "this browser",
                     "raw inputs", "pillar scores", "total", "model version", "unchanged", "new score", "remove individual",
                     "clearing browser data", "download pdf", "keep/share", "current catalog", "refresh", "cannot recover", "before this feature"]:
            assert term in content, (query, term)
        assert "email" not in str(entry).lower()
        assert "pin" not in str(entry).lower()
        assert "reports remain unchanged" not in content


def test_help_restart_search_explains_demo_default_and_explicit_archive_reopening():
    results = get_help_response("/api/help/search", params={"q": "Restart default address"}).json()["results"]
    entry = next(item for item in results if item["id"] == "address-and-records")
    content = " ".join(section["text"] for section in entry["sections"]).lower()
    for term in ["opening", "restart", "california demo", "explicitly reopen"]:
        assert term in content


def test_help_covers_the_current_entry_import_and_results_workflow():
    entries = {entry["id"]: entry for entry in guide_entries()}
    faqs = {entry["id"] for entry in faq_entries()}
    for faq_id in ["listing-imports", "assessment-completeness", "saving-results"]:
        assert faq_id in faqs

    workflow = str(entries["calculator-workflow"])
    for term in ["certification", "listing", "Start Analysis", "same seven-pillar"]:
        assert term.lower() in workflow.lower()

    results = str(entries["results-next-steps"])
    for term in ["Help Me Improve this Score", "Future Cost Liability", "Learn More About These Metrics"]:
        assert term in results


def test_help_climate_and_device_guidance_matches_current_calculator():
    entries = {entry["id"]: entry for entry in guide_entries()}
    climate = str(entries["climate-and-risk"])
    for term in ["wildfire", "flooding", "superstorms", "seismic"]:
        assert term in climate.lower()
    devices = str(entries["device-views"])
    for term in ["desktop", "mobile", "single analysis", "Upload Documents/Photos"]:
        assert term.lower() in devices.lower()


def test_help_uses_current_names_and_does_not_promise_unbuilt_cloud_saves():
    content = str(guide_entries())
    assert "Future Cost Exposure" not in content
    assert "homeâ€™s" not in content
    assert "Future Cost Liability" in content
    saving = next(entry for entry in guide_entries() if entry["id"] == "saving-results")
    assert "this browser" in str(saving).lower()
    assert "cloud" not in str(saving).lower()


def test_help_new_upload_and_print_faqs_match_visible_controls():
    entries = {entry['id']: entry for entry in faq_entries()}
    assert 'Upload Documents/Photos' in str(entries['evidence-and-documents'])
    report = str(entries['print-reports'])
    for label in ['Print Options', 'Print Scorecard Only', 'Print Full Report', 'Email required']:
        assert label in report
    visible = ' '.join(str(entry.get(key, '')) for entry in guide_entries() for key in ['title','question','body','sections'])
    for old in ['Basic or Superior','Choosing Superior','Photo PROCESS','Analyze my Photos']:
        assert old not in visible

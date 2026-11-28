# Certification Backfill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all eight certification systems enrich Basic and Superior analyses with exact mandated facts while presenting likely features as score-neutral homeowner confirmation prompts.

**Architecture:** Extend the versioned certification library with bounded review prompts alongside its existing exact-value rules. Resolve raw certification claims into three separate outputs—effective mandated fields, score-neutral prompts, and recognition/report facts—then render one presentation-only effective home throughout both analysis paths without persisting inferred values as homeowner data.

**Tech Stack:** Python 3, FastAPI, Pydantic, SQLAlchemy, pytest, React, Vite, Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-28-certification-backfill-design.md`

## Global Constraints

- Mandated requirements may populate unanswered fields and use existing scoring rules.
- Likely features remain score-neutral until explicitly confirmed by the homeowner.
- Unsupported details remain unanswered.
- Homeowner-confirmed and imported evidence always wins over certification inference.
- Unknown program edition or level is recognition-only.
- Raw home data must never be replaced with a presentation-only effective snapshot.
- Historical evaluations retain their original certification-library version and evidence snapshot.
- All mappings require official HTTPS citations and exact clauses; third-party marketing summaries cannot authorize inference.
- Basic and Superior must use the same certification evidence behavior.

## Review Focus

- A claim created before the catalog finishes loading must not silently acquire the wrong edition or level; Task 1 tests catalog-unavailable continuation.
- A multi-edition claim restored from a draft with an unlisted edition must remain recognition-only and editable; Tasks 1 and 4 test this path.
- Two certifications suggesting the same prompt must produce one homeowner action with all supporting evidence retained; Task 4 tests deduplication.
- A confirmed prompt followed by certification removal must preserve the homeowner answer and remove only certification evidence; Tasks 6 and 7 test removal.
- Basic analysis must not display or score stale preview data from the previous address; Task 5 tests response identity and address changes.

---

### Task 1: Capture a Matched Certification Pathway

**Files:**
- Modify: `frontend/src/certificationGateway.js`
- Modify: `frontend/src/CertificationGateway.jsx`
- Modify: `frontend/src/AddressPhoto.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/certificationGateway.css`
- Test: `frontend/src/certificationGateway.test.js`
- Test: `frontend/src/propertyLookupCancellation.test.js`

**Interfaces:**
- Consumes: catalog shape `{programs: [{id, name, editions: [{id, label, levels}]}]}`.
- Produces: `normalizeCertificationSelection(selection, catalog) -> {programId, edition, level} | null` and `homeWithCertificationChoice(home, selection, catalog) -> home`.
- Produces: gateway callback `onContinue({programId, edition, level})`.

- [ ] **Step 1: Write failing gateway tests**

Add tests asserting WaterSense automatically yields `watersense-homes / 2.0 / Certified`, Indoor AirPlus requires a level, Passive House requires edition and level, “I’m not sure” remains recognition-only, and an unavailable catalog can only continue with “None known.”

- [ ] **Step 2: Run the targeted tests and verify RED**

Run: `cd frontend && node --test src/certificationGateway.test.js src/propertyLookupCancellation.test.js`

Expected: FAIL because the helper accepts only a program ID and the dialog has no edition/level controls.

- [ ] **Step 3: Implement structured selection**

Implement the interfaces above. Automatically select only a single edition with a single level. Render dependent edition and level controls for ambiguous programs and preserve the existing Basic/Superior callback sequence and cancellation behavior.

- [ ] **Step 4: Run targeted tests and verify GREEN**

Run: `cd frontend && node --test src/certificationGateway.test.js src/propertyLookupCancellation.test.js`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/certificationGateway.js frontend/src/CertificationGateway.jsx frontend/src/AddressPhoto.jsx frontend/src/App.jsx frontend/src/certificationGateway.css frontend/src/certificationGateway.test.js frontend/src/propertyLookupCancellation.test.js
git commit -m "fix: capture certification edition and level"
```

### Task 2: Add Score-Neutral Review Prompts to the Library Schema

**Files:**
- Modify: `backend/app/certifications/schema.py`
- Modify: `backend/app/certifications/__init__.py`
- Modify: `backend/app/certifications/README.md`
- Test: `backend/tests/test_certification_library.py`

**Interfaces:**
- Produces: `ReviewPrompt` Pydantic model with `id`, `levels`, `pillar`, optional `target`, optional `suggestedValue`, `question`, `reason`, `sourceUrl`, `clause`, `timeBasis`, `status`, and `reviewedAt`.
- Extends: `Edition.reviewPrompts: list[ReviewPrompt]`.
- Maintains: current `Rule` validation and official-host restrictions.

- [ ] **Step 1: Write failing schema tests**

Test valid prompts, rejected nonofficial URLs, rejected unknown levels, duplicate prompt IDs, excessive text, and the distinction that prompts may suggest only schema-approved field values without becoming rules.

- [ ] **Step 2: Run the schema tests and verify RED**

Run: `cd backend && python -m pytest tests/test_certification_library.py -q`

Expected: FAIL because `ReviewPrompt` and `Edition.reviewPrompts` do not exist.

- [ ] **Step 3: Implement the bounded schema**

Add the model and edition validation. Keep prompt data declarative; no executable expressions, formulas, or remote retrieval.

- [ ] **Step 4: Run the schema tests and verify GREEN**

Run: `cd backend && python -m pytest tests/test_certification_library.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/certifications/schema.py backend/app/certifications/__init__.py backend/app/certifications/README.md backend/tests/test_certification_library.py
git commit -m "feat: model certification review prompts"
```

### Task 3: Publish the Eight-Program Evidence Matrix

**Files:**
- Modify: `backend/app/certifications/seed.py`
- Create: `backend/tests/test_certification_mappings.py`
- Test: `backend/tests/test_certification_library.py`

**Interfaces:**
- Consumes: `Rule` and `ReviewPrompt` from Task 2.
- Produces: a new certification-library version containing exact rules, report facts, and review prompts for all eight program families.

- [ ] **Step 1: Write failing table-driven mapping tests**

Create one fixture per family and assert the exact contract:

- WaterSense 2.0 Certified: three mandatory fixture rules plus optional water-system prompts.
- ENERGY STAR: recognition/report facts and targeted confirmation prompts, no equipment-type rule.
- Indoor AirPlus V2 Gold: balanced ventilation rule; other health features as prompts/report facts.
- LEED residential: recognition and scorecard-driven prompts, no award-level feature rule.
- NGBS Green: recognition and verification-report prompts, no level-only product rule.
- Phius/PHI: pathway-specific performance facts and prompts; no family-level equipment/material rule.
- FORTIFIED: only exact level/edition wind mappings; roof assembly details as report facts/prompts.
- Wildfire Prepared Home: Class A rule for Base and Plus; level-specific mitigation prompts; conditional siding remains nonautomatic.

- [ ] **Step 2: Run mapping tests and verify RED**

Run: `cd backend && python -m pytest tests/test_certification_mappings.py tests/test_certification_library.py -q`

Expected: FAIL for missing review prompts and new library version.

- [ ] **Step 3: Implement reviewed seed mappings**

Use official program sources and exact clauses from the approved spec. Do not add a rule when the current calculator value overstates the official requirement; use a report fact or prompt instead.

- [ ] **Step 4: Run mapping tests and verify GREEN**

Run: `cd backend && python -m pytest tests/test_certification_mappings.py tests/test_certification_library.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/certifications/seed.py backend/tests/test_certification_mappings.py backend/tests/test_certification_library.py
git commit -m "feat: publish eight-program certification evidence"
```

### Task 4: Resolve Mandated Fields and Review Prompts Separately

**Files:**
- Modify: `backend/app/certifications/resolver.py`
- Modify: `backend/app/certification_resolution.py`
- Modify: `backend/app/routers/certifications.py`
- Test: `backend/tests/test_certification_integration.py`
- Create: `backend/tests/test_certification_resolver.py`

**Interfaces:**
- Extends resolver output with `reviewPrompts: list[dict]`.
- Keeps prompts outside `effectiveInput` and provenance.
- Each returned prompt includes all supporting claims/evidence after deduplication.

- [ ] **Step 1: Write failing resolver tests**

Assert exact matching, recognition-only unknown pathways, prompt level filtering, duplicate-prompt consolidation, conflicting rules, homeowner-answer precedence, address mismatch, certification removal, and prompt score neutrality.

- [ ] **Step 2: Run resolver tests and verify RED**

Run: `cd backend && python -m pytest tests/test_certification_resolver.py tests/test_certification_integration.py -q`

Expected: FAIL because resolver output has no `reviewPrompts`.

- [ ] **Step 3: Implement prompt resolution**

Filter prompts by exact edition and level, suppress prompts for fields already answered by homeowner/imported evidence, consolidate by stable prompt ID and target, and retain all supporting evidence. Do not add prompts to `effectiveInput`.

- [ ] **Step 4: Run resolver and integration tests and verify GREEN**

Run: `cd backend && python -m pytest tests/test_certification_resolver.py tests/test_certification_integration.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/certifications/resolver.py backend/app/certification_resolution.py backend/app/routers/certifications.py backend/tests/test_certification_resolver.py backend/tests/test_certification_integration.py
git commit -m "feat: resolve certification review prompts"
```

### Task 5: Render One Certification-Effective Home in Both Analysis Paths

**Files:**
- Modify: `frontend/src/certifications.js`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/AnalysisFlow.jsx`
- Modify: `frontend/src/Certifications.jsx`
- Modify: `frontend/src/certifications.css`
- Test: `frontend/src/certifications.test.js`
- Test: `frontend/src/certificationGateway.test.js`
- Test: `frontend/src/certificationComponents.test.js`

**Interfaces:**
- Produces: `certificationEffectiveHome(rawHome, previewData, scoreResult) -> presentationHome`.
- Consumes: preview `effectiveInput`, `derivedFeatures`, `recognitions`, `conflicts`, and `reviewPrompts`.
- Preserves: raw `home` for updates, saving, and removal.

- [ ] **Step 1: Write failing presentation tests**

Assert WaterSense fields appear before scoring in Basic review and Superior pillar forms, evidence badges identify the certification, stale preview responses do not cross addresses, raw home values remain unchanged, and API scoring evidence supersedes matching preview data after scoring.

- [ ] **Step 2: Run frontend certification tests and verify RED**

Run: `cd frontend && node --test src/certifications.test.js src/certificationGateway.test.js src/certificationComponents.test.js`

Expected: FAIL because `effectiveHome` currently ignores preview data and Basic renders raw `home`.

- [ ] **Step 3: Implement the shared presentation function**

Overlay preview-derived values for presentation only, then overlay the score response when present. Pass the resulting home to `BroadReview`, `DesktopPillarWizard`, `InclusiveEvidence`, review/completeness views, and other pre-score read-only summaries. Keep edit handlers bound to raw state.

- [ ] **Step 4: Add visible certification evidence to Basic review**

Render filled fields, recognition-only status, time-basis language, and correction affordances without hiding the Generate Basic Analysis action.

- [ ] **Step 5: Run tests and verify GREEN**

Run: `cd frontend && node --test src/certifications.test.js src/certificationGateway.test.js src/certificationComponents.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/certifications.js frontend/src/App.jsx frontend/src/AnalysisFlow.jsx frontend/src/Certifications.jsx frontend/src/certifications.css frontend/src/certifications.test.js frontend/src/certificationGateway.test.js frontend/src/certificationComponents.test.js
git commit -m "fix: show certification-derived home evidence"
```

### Task 6: Add Homeowner Confirmation Prompts to Pillars

**Files:**
- Create: `frontend/src/CertificationReviewPrompts.jsx`
- Create: `frontend/src/certificationReviewPrompts.js`
- Create: `frontend/src/certificationReviewPrompts.css`
- Create: `frontend/src/certificationReviewPrompts.test.js`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/DesktopPillarWizard.jsx`
- Modify: `frontend/src/Certifications.jsx`

**Interfaces:**
- Produces: `promptsForPillar(previewData, pillar, home) -> ReviewPrompt[]`.
- Produces: `confirmCertificationPrompt(home, prompt, value) -> rawHome` with `user-confirmed` provenance.
- Produces: `dismissCertificationPrompt(home, promptId) -> rawHome` storing bounded local dismissal IDs without creating field evidence.

- [ ] **Step 1: Write failing prompt-behavior tests**

Assert pillar routing, score neutrality before confirmation, explicit confirmation provenance, correction, unknown, dismissal, deduplication, and survival of confirmed answers after certification removal.

- [ ] **Step 2: Run prompt tests and verify RED**

Run: `cd frontend && node --test src/certificationReviewPrompts.test.js`

Expected: FAIL because prompt helpers and UI do not exist.

- [ ] **Step 3: Implement prompt helpers and component**

Render prompts adjacent to their relevant pillar questions with Confirm, Edit, Not sure, and Dismiss controls. Prompts never block Next or Continue actions.

- [ ] **Step 4: Integrate desktop and mobile pillar flows**

Use the same component and copy in both layouts. Highlight pending prompts separately from unanswered scored fields.

- [ ] **Step 5: Run prompt tests and verify GREEN**

Run: `cd frontend && node --test src/certificationReviewPrompts.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/CertificationReviewPrompts.jsx frontend/src/certificationReviewPrompts.js frontend/src/certificationReviewPrompts.css frontend/src/certificationReviewPrompts.test.js frontend/src/App.jsx frontend/src/DesktopPillarWizard.jsx frontend/src/Certifications.jsx
git commit -m "feat: add certification confirmation prompts"
```

### Task 7: Preserve Certification Evidence in Scores, Reports, and History

**Files:**
- Modify: `backend/app/schemas.py`
- Modify: `backend/app/repositories.py`
- Modify: `backend/app/routers/scoring.py`
- Modify: `frontend/src/reportModel.js`
- Modify: `frontend/src/evaluationArchive.js`
- Test: `backend/tests/test_scoring_store.py`
- Test: `backend/tests/test_certification_integration.py`
- Test: `frontend/src/reportModel.test.js`
- Test: `frontend/src/evaluationArchive.test.js`

**Interfaces:**
- Archives raw input, `effectiveInput`, complete certification evidence, review prompts, and library version.
- Reports count mandated filled features separately from pending homeowner confirmations.

- [ ] **Step 1: Write failing archive/report tests**

Assert prompt score neutrality, historical library pinning, private certificate identifier exclusion from homeowner reports, separate mandated/pending counts, and confirmed-answer survival after claim removal.

- [ ] **Step 2: Run targeted backend and frontend tests and verify RED**

Run: `cd backend && python -m pytest tests/test_scoring_store.py tests/test_certification_integration.py -q`

Run: `cd frontend && node --test src/reportModel.test.js src/evaluationArchive.test.js`

Expected: FAIL because pending prompt evidence and separate mandated/pending counts are not preserved.

- [ ] **Step 3: Implement persistence and report projection**

Keep the stored raw/effective distinction, include library version and prompt evidence, and expose only homeowner-safe evidence fields in reports.

- [ ] **Step 4: Run targeted tests and verify GREEN**

Run both commands from Step 2.

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/schemas.py backend/app/repositories.py backend/app/routers/scoring.py backend/tests/test_scoring_store.py backend/tests/test_certification_integration.py frontend/src/reportModel.js frontend/src/evaluationArchive.js frontend/src/reportModel.test.js frontend/src/evaluationArchive.test.js
git commit -m "feat: preserve certification evidence in reports"
```

### Task 8: Validate Publication, Migration, and All Eight Flows

**Files:**
- Modify: `backend/app/certification_store.py`
- Modify: `frontend/src/admin/CertificationLibrary.jsx`
- Modify: `frontend/src/admin/certificationLibrary.css`
- Create: `backend/tests/test_certification_eight_program_flows.py`
- Modify: `backend/tests/test_certification_integration.py`
- Modify: `frontend/src/certificationComponents.test.js`

**Interfaces:**
- Publishes a new immutable certification-library version after schema validation.
- Leaves old score runs pinned to their historical versions.
- Admin preview distinguishes rules, prompts, and report-only facts.

- [ ] **Step 1: Write failing publication and eight-family flow tests**

For each family, assert selected pathway, mandated output, expected prompts, no unsupported inference, score change limited to mandated fields, and historical-version behavior. Add admin source/level validation tests.

- [ ] **Step 2: Run integration tests and verify RED**

Run: `cd backend && python -m pytest tests/test_certification_eight_program_flows.py tests/test_certification_integration.py -q`

Expected: FAIL until the new version and prompt-aware publication path are complete.

- [ ] **Step 3: Implement publication and admin presentation**

Validate and publish the new library through the existing draft/rebase/publish workflow. Show exact rules, review prompts, report facts, official sources, and clauses as separate admin sections.

- [ ] **Step 4: Run targeted integration tests and verify GREEN**

Run the command from Step 2 and `cd frontend && node --test src/certificationComponents.test.js`.

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/certification_store.py backend/tests/test_certification_eight_program_flows.py backend/tests/test_certification_integration.py frontend/src/admin/CertificationLibrary.jsx frontend/src/admin/certificationLibrary.css frontend/src/certificationComponents.test.js
git commit -m "feat: publish certification backfill library"
```

### Task 9: Full Regression and Visual Verification

**Files:**
- Modify only files required by failures found during verification.

**Interfaces:**
- Consumes all prior tasks.
- Produces a release-ready local build with evidence from automated and visual checks.

- [ ] **Step 1: Run the complete backend suite**

Run: `cd backend && python -m pytest -q`

Expected: all tests pass with zero failures.

- [ ] **Step 2: Run the complete frontend suite**

Run: `cd frontend && node --test src/*.test.js`

Expected: all tests pass with zero failures.

- [ ] **Step 3: Build the production frontend**

Run: `cd frontend && npm run build`

Expected: Vite exits 0 without build errors.

- [ ] **Step 4: Exercise representative browser flows**

Verify desktop and mobile for WaterSense, one Passive House pathway, Indoor AirPlus Gold, FORTIFIED Gold, and Wildfire Prepared Home Plus. Confirm Basic and Superior show identical evidence classes, prompts remain optional, overrides persist, removal recomputes, and no horizontal overflow appears.

- [ ] **Step 5: Verify the working diff**

Run: `git diff --check` and `git status --short`.

Expected: no whitespace errors; only intended files remain changed or untracked.

- [ ] **Step 6: Commit verification-only corrections if Step 1–5 required code changes**

Stage the exact corrected files shown by `git status --short`, verify the staged diff, and commit them with `git commit -m "test: verify certification backfill flows"`. Skip this step when verification required no changes.

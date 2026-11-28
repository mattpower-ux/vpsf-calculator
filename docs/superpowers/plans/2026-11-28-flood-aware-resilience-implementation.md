# Flood-Aware Resilience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preserve and evaluate flood exposure and flood history so VPSF identifies the strongest resilience threat instead of defaulting to wildfire.

**Architecture:** Introduce structured flood-risk and flood-history evidence alongside the existing protection field. Carry both through enrichment and persistence, score them with a dedicated bounded module, and use a pure hazard-priority function for homeowner-facing recommendations.

**Tech Stack:** FastAPI/Pydantic/Python/pytest; React/JavaScript/Node test runner/Vite.

**Spec:** `docs/superpowers/specs/2026-11-28-flood-risk-resilience-design.md`

## Global Constraints

- Keep mapped exposure, historical evidence, and protective construction separate.
- Unknown or unavailable evidence must never be interpreted as low risk.
- Flood exposure/history must never earn protection points.
- Existing clients and archived homes without the new objects remain valid.
- Do not add a runtime dependency on Florida Flood Record.
- Preserve unrelated dirty-worktree changes.

## Review Focus

- FEMA returns no feature, malformed attributes, or multiple intersecting zones: retain unknown/undetermined rather than low risk (Task 1).
- A saved home is reloaded after enrichment: preserve both flood evidence objects (Task 2).
- A property has both address-level flooding and very-high wildfire exposure: flood must rank first (Task 4).
- FEMA SFHA and address history overlap: cap the combined penalty and explain both without uncontrolled double-counting (Task 3).
- Old archived payloads omit all new fields: scoring and rendering remain backward compatible (Tasks 2, 5).

---

### Task 1: Structured FEMA flood evidence

**Files:**
- Modify: `backend/app/schemas.py`
- Modify: `backend/app/integrations/fema.py`
- Modify: `backend/app/routers/properties.py`
- Test: `backend/tests/test_flood_risk.py`
- Test: `backend/tests/test_wildfire.py`

**Interfaces:**
- Produces: `FloodRisk` Pydantic model and `FemaFloodClient.flood_risk_for_point(latitude, longitude) -> FloodRisk`.
- Consumes: FEMA NFHL point attributes already requested by the integration.

- [ ] **Step 1: Write failing tests for validated SFHA, lower-mapped zone, absent feature, malformed schema, and lookup failure.**
- [ ] **Step 2: Run `pytest backend/tests/test_flood_risk.py -q` and confirm failures are caused by the missing structured model/client method.**
- [ ] **Step 3: Implement `FloodRisk` and return explicit `available`, `undetermined`, or `unavailable` states with source and limitation metadata.**
- [ ] **Step 4: Update `/api/properties/risk` to return `floodRisk` while retaining the legacy `flood` label during migration.**
- [ ] **Step 5: Run the focused tests and commit the task.**

### Task 2: Preserve flood evidence through the home lifecycle

**Files:**
- Modify: `backend/app/schemas.py`
- Modify: `frontend/src/App.jsx`
- Modify: archive/session modules located by `rg "latestSnapshot|savedPropertyToHome|evaluationArchive" frontend/src`
- Test: `frontend/src/propertyLookupCancellation.test.js`
- Test: `frontend/src/evaluationArchive.test.js`
- Test: `frontend/src/scoreRequest.test.js`

**Interfaces:**
- Consumes: `FloodRisk` from Task 1.
- Produces: optional `home.floodRisk` and `home.floodHistory` that survive lookup, save/reload, scoring, and report generation.

- [ ] **Step 1: Write failing frontend tests proving new lookup and saved-home lookup retain `floodRisk`, and archived legacy homes still load.**
- [ ] **Step 2: Run the three focused test files and verify the new assertions fail for discarded evidence.**
- [ ] **Step 3: Add optional backend `FloodHistory`/home fields and merge both objects without replacing the existing protection field.**
- [ ] **Step 4: Preserve the objects in archive and score payload paths.**
- [ ] **Step 5: Run focused tests and commit the task.**

### Task 3: Dedicated flood resilience adjustment

**Files:**
- Create: `backend/app/scoring/flood.py`
- Modify: `backend/app/scoring/engine.py`
- Modify: `backend/app/scoring/seed.py`
- Test: `backend/tests/test_flood_scoring.py`

**Interfaces:**
- Consumes: `PropertyInput.floodRisk`, `PropertyInput.floodHistory`, and legacy flood-protection values.
- Produces: `flood_adjustment(home) -> int` and `flood_explanation(home) -> str`.

- [ ] **Step 1: Write failing tests for no evidence, SFHA exposure, address-level history, overlap cap, known protection, and backward-compatible legacy input.**
- [ ] **Step 2: Run `pytest backend/tests/test_flood_scoring.py -q` and verify expected failures.**
- [ ] **Step 3: Implement bounded negative hazard adjustments and retain positive points only for recognized protective construction.**
- [ ] **Step 4: Integrate the adjustment and explanation into the resilience score without changing the 0–200 cap.**
- [ ] **Step 5: Run focused scoring tests plus existing wildfire/scoring tests and commit.**

### Task 4: Cross-hazard priority ranking

**Files:**
- Create: `frontend/src/resilienceHazards.js`
- Modify: `frontend/src/resilienceFeatures.js`
- Modify: `frontend/src/pillarActionSummary.js`
- Test: `frontend/src/resilienceHazards.test.js`
- Test: `frontend/src/resilienceFeatures.test.js`

**Interfaces:**
- Consumes: structured flood/wildfire evidence and recorded protection features.
- Produces: `rankResilienceHazards(home) -> HazardFinding[]` and `dominantResilienceHazard(home) -> HazardFinding | null`.

- [ ] **Step 1: Write failing tests that rank address-level flood history above very-high regional wildfire, SFHA above generic maintenance, and wildfire first when flood evidence is unknown.**
- [ ] **Step 2: Run focused tests and verify failure due to absent ranking.**
- [ ] **Step 3: Implement pure deterministic ranking with evidence level, severity, source, limitation, and homeowner action.**
- [ ] **Step 4: Replace the wildfire-first action summary with the dominant-hazard output while preserving relevant secondary actions.**
- [ ] **Step 5: Run focused tests and commit.**

### Task 5: Resilience UI and report explanations

**Files:**
- Modify: the Resilience pillar detail component found by `rg "Resilience & Durability|Priority Upgrade" frontend/src`
- Modify: `frontend/src/analysisCompleteness.js`
- Modify: `frontend/src/reportPdf.js`
- Test: existing pillar-detail component test found by `rg "Priority Upgrade|Resilience & Durability" frontend/src --glob "*.test.js"`
- Test: `frontend/src/reportPdf.test.js`

**Interfaces:**
- Consumes: `dominantResilienceHazard(home)` and backend flood explanation.
- Produces: flood-first priority card, evidence/limitation copy, and separate flood-exposure/history/protection completeness rows.

- [ ] **Step 1: Write failing component/report tests for a flood-first heading, source-aware explanation, no wildfire landscaping as the primary action, and legacy-home rendering.**
- [ ] **Step 2: Run the focused tests and verify expected failures.**
- [ ] **Step 3: Render the dominant concern and supporting evidence in homeowner language, with flood actions appropriate to the available evidence.**
- [ ] **Step 4: Update completeness and printable report output without implying exact depth or certainty.**
- [ ] **Step 5: Run focused tests and commit.**

### Task 6: Yankeetown regression fixture

**Files:**
- Create: `backend/tests/fixtures/yankeetown_flood_home.json`
- Modify: `backend/tests/test_flood_scoring.py`
- Modify: `frontend/src/resilienceHazards.test.js`

**Interfaces:**
- Consumes: generic structured evidence interfaces; no production address hardcoding.
- Produces: regression coverage for 5 55th Street behavior.

- [ ] **Step 1: Add a fixture with FEMA/high-risk mapping, editor-confirmed address history, very-high wildfire context, and explicit source limitations.**
- [ ] **Step 2: Write failing/confirming integration assertions that flooding ranks first, reduces resilience, and keeps wildfire secondary.**
- [ ] **Step 3: Run backend and frontend fixture tests; adjust only generic implementation defects uncovered by the fixture.**
- [ ] **Step 4: Commit the regression task.**

### Task 7: Full verification and visual QA

**Files:**
- Modify only if verification exposes a defect, using a new red-green cycle.
- Add QA captures under `docs/qa/2026-11-28-flood-resilience/`.

**Interfaces:**
- Consumes: all prior tasks.
- Produces: verified desktop/mobile behavior and release evidence.

- [ ] **Step 1: Run the full backend test suite.**
- [ ] **Step 2: Run the full frontend test suite.**
- [ ] **Step 3: Run the production frontend build.**
- [ ] **Step 4: Exercise desktop and mobile flows for Yankeetown, a wildfire-only home, a lower-mapped flood-zone home, and unavailable FEMA data.**
- [ ] **Step 5: Inspect the final diff for accidental certification-work overlap and commit verification artifacts separately.**


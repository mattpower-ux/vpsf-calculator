# VPSF Remodeling Cost Estimator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Future Cost Exposure dead ends with backend-generated, state/metro-adjusted low, typical, and high planning ranges for every active VPSF recommendation and major-system replacement.

**Architecture:** Add a versioned cost catalog and deterministic estimation engine to the existing FastAPI/SQLAlchemy service. Seed it from reviewed CSV files, persist published versions and audits in `/var/data/vpsf.db`, expose homeowner and admin APIs, and migrate the React Future Cost Exposure screen to backend estimates while retaining a minimal national outage fallback.

**Tech Stack:** Python 3.12, FastAPI, Pydantic 2, SQLAlchemy 2, SQLite on Render persistent disk, pytest, React, Vite, Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-28-remodeling-cost-estimator-design.md`

## Global Constraints

- First-release localization is state or metro level, not ZIP-level pricing.
- Cover every active cost action plus `roof-replacement`, `hvac-replacement`, and `water-heater-replacement` with a specific assembly or approved broad fallback.
- Return low, typical, and high installed USD ranges; never return zero, negative, nonfinite, or reversed ranges.
- Missing information widens the range and lowers confidence instead of producing `Local quote needed` or `Cost unestimated`.
- Do not copy proprietary cost tables or call hidden third-party APIs. Every seed row needs reviewed source metadata and a permissible-use note.
- Keep cost estimation separate from VPSF scoring; estimates cannot change points.
- Published catalogs are immutable and estimates are reproducible by catalog version.
- Runtime durable files must live under `/var/data`; builds and pre-deploy commands cannot depend on the Render disk.
- Preserve unrelated work already present in the dirty worktree.

## Review Focus

- Unknown equipment type must still return a preliminary broad range, not null or zero; pin this in Task 4 engine tests.
- A malformed, unsupported, or partially uploaded CSV must not replace the active catalog; pin this in Task 6 publication tests.
- An unmapped ZIP/state/metro must use the national factor and visibly identify the fallback; pin this in Task 3 regional tests.
- An audit write failure must not suppress an otherwise valid estimate; pin this in Task 5 API tests.
- A backend outage or invalid response must render the national fallback without the banned dead-end copy; pin this in Task 7 and Task 8 frontend tests.

---

### Task 1: Cost catalog contracts and coverage registry

**Files:**
- Create: `backend/app/costs/__init__.py`
- Create: `backend/app/costs/schema.py`
- Create: `backend/app/costs/actions.py`
- Test: `backend/tests/test_cost_catalog_schema.py`

**Interfaces:**
- Consumes: active need tags currently emitted by `backend/app/advice/context.py::needs`.
- Produces: `ACTIVE_COST_ACTION_IDS: frozenset[str]`, `CostCatalog`, `CostItem`, `RegionalFactor`, `CostSource`, `EstimateRequest`, `EstimateResponse`, and nested response models.

- [ ] **Step 1: Write failing schema tests**

Add tests named `test_active_cost_actions_cover_every_emitted_need`, `test_catalog_rejects_invalid_ranges_and_unknown_rules`, and `test_catalog_requires_specific_or_fallback_coverage`. Assert that every string key emitted by `needs()` plus the three major replacements is present, low ≤ typical ≤ high, all amounts are finite and positive, duplicate IDs fail, source/review metadata is required, and missing action coverage fails validation.

- [ ] **Step 2: Run the tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_catalog_schema.py -q`

Expected: collection/import failure because `app.costs` does not exist.

- [ ] **Step 3: Implement bounded Pydantic contracts and action registry**

Define strict models with `extra='forbid'`. Use these stable names:

- `ACTIVE_COST_ACTION_IDS`
- `CostBand(low: float, typical: float, high: float)`
- `CostSource(id, publisher, title, url, publishedAt, reviewedAt, licensingNote)`
- `CostItem(id, actionIds, pillar, category, name, unit, quantityRule, material, laborHours, fixedCosts, minimumCharge, contingencyLow, contingencyHigh, included, excluded, fallbackInstalled, sourceIds, active)`
- `RegionalFactor(id, label, states, metros, materialMultiplier, laborMultiplier, reviewedAt, sourceIds)`
- `CostCatalog(version, reviewedAt, currency='USD', status='published', sources, items, regions)`
- `EstimateRequest(home: PropertyInput, actionIds: list[str], corrections: dict[str, float])`
- `EstimateResponse(catalogVersion, estimatedAt, region, estimates, total)`

Limit corrections to allowlisted quantity keys, positive finite values, and 64 entries.

- [ ] **Step 4: Run tests and confirm GREEN**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_catalog_schema.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add backend/app/costs backend/tests/test_cost_catalog_schema.py
git commit -m "feat: define cost estimator catalog contracts"
```

### Task 2: Reviewed seed catalog and CSV loader

**Files:**
- Create: `backend/app/data/cost_catalog_v1.csv`
- Create: `backend/app/data/cost_regions_v1.csv`
- Create: `backend/app/data/cost_sources_v1.json`
- Create: `backend/app/costs/seed.py`
- Test: `backend/tests/test_cost_catalog_seed.py`
- Reference: `frontend/src/futureCosts.js`
- Reference: `backend/app/advice/context.py`

**Interfaces:**
- Consumes: Task 1 schema and `ACTIVE_COST_ACTION_IDS`.
- Produces: `load_seed_catalog() -> CostCatalog` and `seed_catalog_payload() -> dict`.

- [ ] **Step 1: Write failing seed tests**

Add `test_seed_catalog_covers_all_active_actions`, `test_seed_sources_are_reviewed_and_public`, `test_seed_rows_have_distinct_homeowner_scopes`, and `test_seed_loader_is_deterministic`. Assert no action relies on an empty range, all source URLs are public HTTPS, source/review dates parse, licensing notes are nonempty, and repeated loads are equal but detached.

- [ ] **Step 2: Run the tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_catalog_seed.py -q`

Expected: FAIL because seed files and loader do not exist.

- [ ] **Step 3: Build the independent source registry and seed CSVs**

Populate one or more specific assemblies for all action IDs. Preserve the reviewed national roof/HVAC/water-heater ranges and source URLs currently in `futureCosts.js`. For other actions, use reviewed government, manufacturer, trade, or independently published cost sources; record the source date, review date, and permissible-use note. Use broad fallbacks only when a narrower assembly cannot be supported. Do not scrape or transcribe Homewyse tables.

Use fixed CSV columns matching `CostItem` fields. Encode list fields as pipe-delimited stable IDs and numeric bands as explicit low/typical/high columns. Include national factor `us-national` with multipliers `1.0`, then state/metro rows whose factors are supported by the source registry.

- [ ] **Step 4: Implement the loader**

Implement `load_seed_catalog()` with `csv.DictReader`, explicit decimal parsing, pipe-list parsing, source lookup, and final `CostCatalog.model_validate`. Cache only the immutable serialized seed and return a deep copy.

- [ ] **Step 5: Run seed and schema tests**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_catalog_schema.py backend/tests/test_cost_catalog_seed.py -q`

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add backend/app/data/cost_catalog_v1.csv backend/app/data/cost_regions_v1.csv backend/app/data/cost_sources_v1.json backend/app/costs/seed.py backend/tests/test_cost_catalog_seed.py
git commit -m "feat: seed complete remodeling cost catalog"
```

### Task 3: Regional resolution and quantity rules

**Files:**
- Create: `backend/app/costs/regions.py`
- Create: `backend/app/costs/quantities.py`
- Test: `backend/tests/test_cost_quantity_rules.py`
- Test: `backend/tests/test_cost_regions.py`

**Interfaces:**
- Consumes: `CostCatalog`, `CostItem`, `PropertyInput`, and corrections from Task 1.
- Produces: `resolve_region(home: PropertyInput, catalog: CostCatalog) -> ResolvedRegion` and `derive_quantity(item: CostItem, home: PropertyInput, corrections: dict[str, float]) -> QuantityResult`.

- [ ] **Step 1: Write failing regional tests**

Test exact state match, configured metro match when city/state match, national fallback for missing/invalid location, deterministic resolution, and the Review Focus expectation that fallback is labeled `National planning factor` with both multipliers `1.0`.

- [ ] **Step 2: Run regional tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_regions.py -q`

Expected: FAIL because `regions.py` is missing.

- [ ] **Step 3: Implement `resolve_region`**

Normalize state and city without changing the stored home. Prefer exact configured metro, then state, then `us-national`. Return region ID, label, material/labor multipliers, and `fallback: bool`.

- [ ] **Step 4: Run regional tests and confirm GREEN**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_regions.py -q`

Expected: PASS.

- [ ] **Step 5: Write failing quantity-rule tests**

Cover `whole-home`, `floor-area`, `roof-area-proxy`, `wall-area-proxy`, `bathroom-fixtures`, `openings-proxy`, `hvac-capacity-proxy`, `linear-feet-proxy`, and `device-count`. Assert explicit corrections win; verified facts beat proxies; missing facts produce a bounded fallback; invalid values never become zero; each result includes `quantity`, `unit`, `basis`, `confidencePenalty`, and `assumptions`.

- [ ] **Step 6: Run quantity tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_quantity_rules.py -q`

Expected: FAIL because `quantities.py` is missing.

- [ ] **Step 7: Implement named quantity rules**

Implement a dispatch table `QUANTITY_RULES: dict[str, Callable]`; reject unknown rule IDs during catalog validation. Keep every rule pure and clamp proxy quantities to catalog-specified bounds.

- [ ] **Step 8: Run quantity and region tests**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_quantity_rules.py backend/tests/test_cost_regions.py -q`

Expected: PASS.

- [ ] **Step 9: Commit**

```powershell
git add backend/app/costs/regions.py backend/app/costs/quantities.py backend/tests/test_cost_quantity_rules.py backend/tests/test_cost_regions.py
git commit -m "feat: derive project quantities and broad regional factors"
```

### Task 4: Deterministic estimate engine and confidence

**Files:**
- Create: `backend/app/costs/engine.py`
- Test: `backend/tests/test_cost_engine.py`

**Interfaces:**
- Consumes: Task 1 contracts, `resolve_region`, and `derive_quantity`.
- Produces: `estimate_costs(request: EstimateRequest, catalog: CostCatalog, now: datetime | None = None) -> EstimateResponse`.

- [ ] **Step 1: Write failing engine tests**

Cover one multi-assembly action, totals, regional material/labor factors, minimum charges, outward rounding, contingency, explicit exclusions, deterministic output when `now` is fixed, duplicate requested IDs, unknown action rejection, and no mutation of inputs. Add the Review Focus test: unknown HVAC type and age still return a positive preliminary low/typical/high broad range with assumptions.

- [ ] **Step 2: Run engine tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_engine.py -q`

Expected: FAIL because `engine.py` is missing.

- [ ] **Step 3: Implement `estimate_costs`**

For each cost item, compute material and labor bands separately, apply fixed costs and bounded contingency, enforce minimum charges, round low downward and high upward to catalog-appropriate increments, and aggregate action and request totals. Set confidence to `high`, `medium`, or `preliminary` from quantity and regional penalties. Return at most two ranked accuracy questions per action.

- [ ] **Step 4: Run engine and dependency tests**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_engine.py backend/tests/test_cost_quantity_rules.py backend/tests/test_cost_regions.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add backend/app/costs/engine.py backend/tests/test_cost_engine.py
git commit -m "feat: calculate transparent planning cost ranges"
```

### Task 5: Versioned persistence, startup seed, and estimate API

**Files:**
- Modify: `backend/app/models.py`
- Modify: `backend/app/db.py`
- Create: `backend/app/costs/store.py`
- Create: `backend/app/routers/costs.py`
- Modify: `backend/app/main.py`
- Test: `backend/tests/test_cost_store.py`
- Test: `backend/tests/test_cost_api.py`

**Interfaces:**
- Consumes: `load_seed_catalog`, `CostCatalog`, `EstimateRequest`, and `estimate_costs`.
- Produces: `seed_cost_catalog(db)`, `load_active_catalog(db) -> CostCatalog`, `publish_catalog(db, catalog, actor)`, audit persistence, and `POST /api/cost-estimates`.

- [ ] **Step 1: Write failing store tests**

Test first-start seed, idempotent startup, immutable published versions, exactly one active version, detached loads, and catalog history. Use an in-memory SQLite database.

- [ ] **Step 2: Run store tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_store.py -q`

Expected: FAIL because cost records/store do not exist.

- [ ] **Step 3: Add persistence models and store**

Add `CostCatalogRecord(version, payload, active, created_at)`, `CostCatalogDraftRecord(id=1, revision, payload, updated_at)`, `CostCatalogAuditRecord(action, actor, revision, version, created_at)`, and `CostEstimateAuditRecord(catalog_version, request_snapshot, response_snapshot, created_at)`. Follow the existing scoring/certification publication patterns and use JSON payloads for immutable catalog snapshots.

- [ ] **Step 4: Run store tests and confirm GREEN**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_store.py -q`

Expected: PASS.

- [ ] **Step 5: Write failing API tests**

Test valid estimates, empty and unknown action lists, malformed corrections, catalog version in response, national fallback region, and database round trip. Add the Review Focus test by forcing audit persistence to raise after calculation and assert the endpoint still returns `200` with the estimate while logging the audit failure.

- [ ] **Step 6: Run API tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_api.py -q`

Expected: FAIL because the route is unavailable.

- [ ] **Step 7: Implement and register the API**

Add `POST /api/cost-estimates`, load the active catalog, calculate the response, attempt the audit in an isolated transaction/error boundary, and return the calculated response. Register the router in `main.py`; call `seed_cost_catalog` from `init_db()` after tables exist.

- [ ] **Step 8: Run store, API, and health tests**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_store.py backend/tests/test_cost_api.py backend/tests/test_api.py -q`

Expected: PASS.

- [ ] **Step 9: Commit**

```powershell
git add backend/app/models.py backend/app/db.py backend/app/costs/store.py backend/app/routers/costs.py backend/app/main.py backend/tests/test_cost_store.py backend/tests/test_cost_api.py
git commit -m "feat: persist and serve versioned cost estimates"
```

### Task 6: Safe CSV draft and publication API

**Files:**
- Create: `backend/app/costs/importer.py`
- Create: `backend/app/costs/source_files.py`
- Create: `backend/app/routers/admin_costs.py`
- Modify: `backend/app/main.py`
- Test: `backend/tests/test_admin_cost_catalog.py`

**Interfaces:**
- Consumes: authenticated admin dependency, Task 1 schema, Task 2 CSV format, and Task 5 store.
- Produces: `parse_catalog_upload(files) -> CostCatalog`, draft get/save/validate endpoints, preview diff, history, and atomic publish.

- [ ] **Step 1: Write failing admin publication tests**

Test authentication, bounded upload size, UTF-8/CSV parsing, optimistic revision conflicts, validation preview, changed-range summary, complete coverage, immutable publication, and history. Add the Review Focus test: malformed/partial upload returns `422` and leaves both draft and active catalog unchanged. Test source-document upload separately: allow reviewed PDF/CSV/JSON documents, reject path traversal and unsupported content, store by checksum beneath a supplied persistent root, and never fetch citation URLs automatically.

- [ ] **Step 2: Run tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_admin_cost_catalog.py -q`

Expected: FAIL because admin cost routes do not exist.

- [ ] **Step 3: Implement bounded importer and admin routes**

Use the existing `require_admin_session`. Add endpoints under `/api/admin/costs`: `GET /draft`, `PUT /draft`, `POST /validate`, `POST /publish`, `GET /history`, and `POST /sources`. Keep the parser data-only; never execute formulas from uploaded cells. Require an explicit `acknowledgedLargeChanges` list for rows exceeding the configured change threshold. Implement `store_source_file(file, persistent_root) -> StoredCostSourceFile` with a byte limit, allowlisted MIME types, SHA-256 naming, atomic write, and a relative database path rooted at `cost-estimator/sources/`.

- [ ] **Step 4: Run admin and store tests**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_admin_cost_catalog.py backend/tests/test_cost_store.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add backend/app/costs/importer.py backend/app/costs/source_files.py backend/app/routers/admin_costs.py backend/app/main.py backend/tests/test_admin_cost_catalog.py
git commit -m "feat: publish reviewed cost catalogs safely"
```

### Task 7: Frontend API client and complete outage fallback

**Files:**
- Modify: `frontend/src/api/client.js`
- Modify: `frontend/src/futureCosts.js`
- Modify: `frontend/src/futureCosts.test.js`
- Create: `frontend/src/costEstimateClient.test.js`

**Interfaces:**
- Consumes: `POST /api/cost-estimates` response from Task 5.
- Produces: `getCostEstimates(home, actionIds, corrections, signal)`, expanded `buildFutureCosts(home)`, and `normalizeCostEstimateResponse(value)`.

- [ ] **Step 1: Write failing client-contract tests**

Assert request path/body/signal, response normalization, rejection of nonfinite/reversed/zero ranges, and catalog/region/confidence preservation.

- [ ] **Step 2: Run tests and confirm RED**

Run: `node --test src/costEstimateClient.test.js`

Expected: FAIL because the client functions do not exist.

- [ ] **Step 3: Implement client and normalizer**

Add `getCostEstimates` to `api/client.js`. Keep normalizer pure and reject invalid responses so the UI can use fallback data safely.

- [ ] **Step 4: Run client tests and confirm GREEN**

Run: `node --test src/costEstimateClient.test.js`

Expected: PASS.

- [ ] **Step 5: Write failing fallback tests**

Extend `futureCosts.test.js` so unknown roof, HVAC, and water-heater types return positive preliminary national ranges; invalid ZIP uses `National planning factor`; and no row or subtotal contains `Local quote needed`, `Cost unestimated`, null prices, NaN, or infinity.

- [ ] **Step 6: Run fallback tests and confirm RED**

Run: `node --test src/futureCosts.test.js`

Expected: FAIL on current null-cost behavior.

- [ ] **Step 7: Implement the minimal versioned fallback**

Add broad national ranges for unknown types and return `catalogVersion: 'frontend-fallback-1'`, `confidence: 'preliminary'`, and explicit assumptions. Preserve current specific ranges when known.

- [ ] **Step 8: Run both frontend cost test files**

Run: `node --test src/futureCosts.test.js src/costEstimateClient.test.js`

Expected: PASS.

- [ ] **Step 9: Commit**

```powershell
git add frontend/src/api/client.js frontend/src/futureCosts.js frontend/src/futureCosts.test.js frontend/src/costEstimateClient.test.js
git commit -m "feat: add cost estimate client and outage fallback"
```

### Task 8: Future Cost Exposure integration and homeowner presentation

**Files:**
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/App.css`
- Create: `frontend/src/futureCostScreen.test.js`
- Modify: `frontend/src/api/client.js`

**Interfaces:**
- Consumes: `getCostEstimates`, normalized backend response, and `buildFutureCosts` fallback.
- Produces: Future Cost Exposure cards with low/high range, typical value, broad region, confidence, inclusion/exclusion details, assumptions, sources, and accuracy questions.

- [ ] **Step 1: Write failing screen contract tests**

Assert that screen 18 requests `roof-replacement`, `hvac-replacement`, and `water-heater-replacement`; uses backend data when valid; uses fallback on rejected/invalid responses; and renders region, typical value, confidence, included work, exclusions, assumptions, and source review dates. Add the Review Focus assertion that `Local quote needed`, `Cost unestimated`, and `Not enough information for a subtotal` are absent from both normal and fallback source/render contracts.

- [ ] **Step 2: Run tests and confirm RED**

Run: `node --test src/futureCostScreen.test.js`

Expected: FAIL on current synchronous frontend-only screen.

- [ ] **Step 3: Implement data loading and presentation**

Extract a small `useCostEstimates(home, actionIds)` hook or equivalent focused helper. Show loading without erasing fallback content, replace atomically when a valid backend response arrives, and retain fallback on error. Use homeowner copy from the spec and keep contractor-quote guidance inside the expandable caveat.

- [ ] **Step 4: Run focused frontend tests**

Run: `node --test src/futureCostScreen.test.js src/futureCosts.test.js src/costEstimateClient.test.js`

Expected: PASS.

- [ ] **Step 5: Run the frontend suite and build**

Run: `$files = Get-ChildItem src -Filter *.test.js | Select-Object -ExpandProperty FullName; node --test $files`

Expected: all estimator tests pass; report any unrelated pre-existing failures by name.

Run: `npm run build`

Expected: exit 0; existing chunk-size warnings may remain.

- [ ] **Step 6: Commit**

```powershell
git add frontend/src/App.jsx frontend/src/App.css frontend/src/futureCostScreen.test.js frontend/src/api/client.js
git commit -m "feat: show useful future cost planning ranges"
```

### Task 9: Render durability, backup helper, and final verification

**Files:**
- Create: `backend/app/costs/backup.py`
- Create: `backend/tests/test_cost_backup.py`
- Modify: `render.yaml` only if verification finds a mismatch with `/var/data` configuration
- Modify: `README.md`

**Interfaces:**
- Consumes: configured SQLite URL and Render `/var/data` mount.
- Produces: `backup_cost_database(database_url: str, destination_dir: Path, now: datetime | None = None) -> Path` and documented restore/export procedure.

- [ ] **Step 1: Write failing backup tests**

Assert SQLite's backup API creates a readable consistent copy, uses a timestamped filename beneath the supplied destination, never overwrites an existing backup, rejects destinations outside the configured persistent root in production mode, and leaves the source database unchanged.

- [ ] **Step 2: Run tests and confirm RED**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests/test_cost_backup.py -q`

Expected: FAIL because `backup.py` does not exist.

- [ ] **Step 3: Implement backup helper and document operations**

Use `sqlite3.Connection.backup`, not file copying. Document `/var/data/vpsf.db`, `/var/data/cost-estimator/sources`, `/var/data/backups`, startup seed behavior, SCP export, and the warning that Render disk snapshots are not the SQLite restore procedure. Confirm `render.yaml` already mounts the 1 GB disk at `/var/data`; do not alter it if it matches.

- [ ] **Step 4: Run backup and full backend tests**

Run: `$env:PYTHONPATH='backend'; python -m pytest backend/tests -q`

Expected: all estimator tests pass; report any unrelated pre-existing failures by name.

- [ ] **Step 5: Run final frontend verification**

Run from `frontend`: `$files = Get-ChildItem src -Filter *.test.js | Select-Object -ExpandProperty FullName; node --test $files`

Expected: estimator tests pass; report unrelated pre-existing failures by name.

Run separately from `frontend`: `npm run build`

Expected: exit 0. Running separately prevents a later build from masking a failing test command.

- [ ] **Step 6: Inspect the final diff and estimator coverage**

Run: `git diff --check; git status --short; rg -n "Local quote needed|Cost unestimated" frontend/src backend/app`

Expected: no whitespace errors; only intended files changed; banned copy absent from active UI code and allowed only in tests asserting absence or historical documentation.

- [ ] **Step 7: Commit**

```powershell
git add backend/app/costs/backup.py backend/tests/test_cost_backup.py README.md render.yaml
git commit -m "docs: document cost estimator persistence and recovery"
```


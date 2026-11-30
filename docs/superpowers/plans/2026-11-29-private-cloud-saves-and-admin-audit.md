# Private Cloud Saves and Admin Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add optional passwordless email accounts that privately save VPSF searches, drafts, property details, and scores across devices while preserving anonymous use and providing complete protected admin reporting.

**Architecture:** Keep the current local draft and completed-score archives as the offline source of last resort. Add Supabase OTP verification, exchange the verified Supabase JWT for a VPSF-owned secure HTTP-only session, and enforce ownership in the FastAPI layer. Extend the existing property-query/score persistence with anonymous-session, user, assessment, search, and bounded audit records rather than duplicating property and score data.

**Tech Stack:** React/Vite, `@supabase/supabase-js`, FastAPI, SQLAlchemy 2, SQLite on the Render persistent disk with PostgreSQL-compatible models, PyJWT/JWKS validation, pytest, Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-29-private-cloud-saves-and-admin-audit-design.md`

## Global Constraints

- Anonymous visitors must be able to complete the entire calculator and generate a score without signing in.
- Cloud saving is optional and requires a verified email; email and IP address are never authorization keys.
- The backend derives user identity from a validated secure session, never from request JSON.
- Every address-search attempt, including failure and abandonment, must be visible to authenticated admins.
- Private answers, uploads, certification selections, and scores must never be shared by address matching.
- Preserve the current browser draft and evaluation archive as a local fallback; failed cloud writes cannot erase valid local data.
- Claiming an anonymous session requires both a verified user session and the originating raw anonymous token; claims are atomic and idempotent.
- Anonymous abandoned records expire after 90 days; minimized security/admin audit records expire after one year.
- Existing production records must survive an explicit, backed-up schema migration.
- User OTP sessions and existing admin sessions remain separate.
- Do not use OpenAI Sites; deployment remains GitHub plus Render.

## Review Focus

- Two tabs edit the same assessment version: the stale tab receives `409` and retains its local draft instead of overwriting the newer cloud record (Task 4).
- A shared-address lookup by a different user returns only reusable public evidence and never another user's snapshot, certification, upload, or score (Task 5).
- A local archive contains duplicate score runs and an oversized or malformed entry: valid unique records import idempotently while invalid records stay local with a visible error (Task 7).
- Supabase is unavailable after a score is generated: the score remains locally archived, the UI reports local-only status, and retry does not duplicate it (Task 7).
- A deleted account still has historical admin events: email, token digest, snapshots, and upload references are removed or anonymized while the minimized deletion event remains (Task 9).

---

### Task 1: Ownership Schema and Safe Migration

**Files:**
- Create: `backend/app/cloud_save_schema.py`
- Modify: `backend/app/models.py`
- Modify: `backend/app/db.py`
- Test: `backend/tests/test_cloud_save_schema.py`

**Interfaces:**
- Produces models `UserRecord`, `UserSessionRecord`, `AnonymousSessionRecord`, `AddressSearchRecord`, `AssessmentRecord`, and `AssessmentEventRecord`.
- Produces `ensure_cloud_save_schema(engine: Engine) -> None` and `backup_database_before_cloud_save_migration(engine: Engine) -> Path | None`.
- Extends `PropertyQueryRecord`, `PropertyRecord`, `ScoreRunRecord`, and `SourceDocumentRecord` with nullable ownership/assessment foreign keys without assigning legacy ownership.

- [ ] **Step 1: Write failing migration tests**

Add tests proving a legacy SQLite database is backed up before alteration; all existing rows survive; the six new tables and ownership columns are created; running the migration twice is safe; foreign keys, unique provider ID, unique token digests, assessment version, and indexes exist; and no legacy record is inferred to belong to a user by address, email, session ID, or IP.

- [ ] **Step 2: Run the migration tests and verify failure**

Run: `cd backend && pytest tests/test_cloud_save_schema.py -q`

Expected: FAIL because the models and migration functions do not exist.

- [ ] **Step 3: Add the focused ownership models**

Implement the model fields approved in the spec. Store only `AnonymousSessionRecord.token_digest` and `UserSessionRecord.token_hash`; use UTC timestamps; make `AssessmentRecord.version` start at `1`; constrain statuses to application-validated bounded strings; link existing query/property/score/document records by nullable foreign key.

- [ ] **Step 4: Implement the idempotent migration and backup**

Follow the repository's existing production-safe schema helpers, but keep this migration in `cloud_save_schema.py`. For SQLite, copy the database to a timestamped sibling backup before the first mutation. For PostgreSQL, execute transactional DDL without filesystem backup and require the deployment runbook's managed backup step.

- [ ] **Step 5: Invoke the migration from `init_db()` and rerun tests**

Run: `cd backend && pytest tests/test_cloud_save_schema.py tests/test_certification_migration_backup.py -q`

Expected: PASS with existing migration-backup behavior unchanged.

- [ ] **Step 6: Commit**

```bash
git add backend/app/cloud_save_schema.py backend/app/models.py backend/app/db.py backend/tests/test_cloud_save_schema.py
git commit -m "feat: add private save ownership schema"
```

### Task 2: Supabase Verification Exchange and VPSF User Sessions

**Files:**
- Create: `backend/app/user_auth.py`
- Create: `backend/app/routers/user_auth.py`
- Modify: `backend/app/config.py`
- Modify: `backend/app/main.py`
- Modify: `backend/requirements.txt`
- Test: `backend/tests/test_user_auth.py`

**Interfaces:**
- Consumes `UserRecord` and `UserSessionRecord` from Task 1.
- Produces `validate_supabase_token(token: str, settings: Settings) -> VerifiedIdentity`.
- Produces `create_user_session(identity: VerifiedIdentity, response: Response, db: Session) -> UserRecord`.
- Produces dependencies `optional_user(request: Request, db: Session) -> UserRecord | None` and `require_user(...) -> UserRecord`.
- Produces routes `POST /api/user/session`, `GET /api/user/session`, and `DELETE /api/user/session`.

- [ ] **Step 1: Add failing authentication tests**

Test valid JWKS signature, issuer, audience, expiry, verified-email requirement, disabled users, unknown `kid`, malformed tokens, generic error responses, session-cookie attributes (`HttpOnly`, `Secure` in production, `SameSite=Lax`, bounded expiry), token hashing, logout revocation, expired session rejection, and no email-existence disclosure.

- [ ] **Step 2: Run tests and verify failure**

Run: `cd backend && pytest tests/test_user_auth.py -q`

Expected: FAIL because the authentication module and routes do not exist.

- [ ] **Step 3: Add configuration and JWT validation**

Add `SUPABASE_URL`, `SUPABASE_JWT_AUDIENCE` (default `authenticated`), `SUPABASE_JWKS_CACHE_SECONDS`, `USER_SESSION_DAYS`, and `USER_AUTH_ENABLED`. Add a pinned PyJWT crypto dependency. Fetch and cache only the configured project's JWKS with bounded timeout/size; validate `iss`, `aud`, `exp`, `sub`, and `email_confirmed_at`/equivalent verified claim.

- [ ] **Step 4: Add VPSF session creation and dependencies**

Generate a random session token, store only its SHA-256 hash, set the secure cookie, update `last_activity_at`, and return only bounded account metadata. Do not reuse admin authentication or expose provider access tokens after exchange.

- [ ] **Step 5: Add routes and verify tests**

Run: `cd backend && pytest tests/test_user_auth.py -q`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add backend/app/user_auth.py backend/app/routers/user_auth.py backend/app/config.py backend/app/main.py backend/requirements.txt backend/tests/test_user_auth.py
git commit -m "feat: add passwordless user sessions"
```

### Task 3: Anonymous Sessions and Atomic Claiming

**Files:**
- Create: `backend/app/anonymous_sessions.py`
- Create: `backend/app/routers/anonymous_sessions.py`
- Modify: `backend/app/main.py`
- Test: `backend/tests/test_anonymous_claims.py`

**Interfaces:**
- Consumes `optional_user`/`require_user` from Task 2 and ownership models from Task 1.
- Produces `digest_anonymous_token(raw_token: str) -> str`.
- Produces `resolve_anonymous_session(raw_token: str, db: Session, *, create: bool) -> AnonymousSessionRecord | None`.
- Produces `claim_anonymous_session(user: UserRecord, raw_token: str, db: Session) -> ClaimResult`.
- Produces `POST /api/anonymous-session` and authenticated `POST /api/anonymous-session/claim`.

- [ ] **Step 1: Write failing anonymous-session tests**

Cover strong token validation, raw-token non-persistence, same-token idempotency, missing/wrong token rejection, atomic claim of unowned searches/assessments, repeated claim idempotency, refusal to reassign records owned by another user, and rollback when any ownership update fails.

- [ ] **Step 2: Run tests and verify failure**

Run: `cd backend && pytest tests/test_anonymous_claims.py -q`

Expected: FAIL because the anonymous-session service does not exist.

- [ ] **Step 3: Implement token resolution and claim transaction**

Accept URL-safe tokens with at least 256 bits of entropy and a strict maximum length. Compare digests, never raw values. Within one transaction, assign `user_id` and clear anonymous ownership only for currently unowned records linked to that anonymous session.

- [ ] **Step 4: Add routes and rerun tests**

Run: `cd backend && pytest tests/test_anonymous_claims.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/anonymous_sessions.py backend/app/routers/anonymous_sessions.py backend/app/main.py backend/tests/test_anonymous_claims.py
git commit -m "feat: claim anonymous assessment sessions"
```

### Task 4: Private Assessment Persistence and Optimistic Concurrency

**Files:**
- Create: `backend/app/assessment_store.py`
- Create: `backend/app/routers/assessments.py`
- Create: `backend/app/assessment_schemas.py`
- Modify: `backend/app/main.py`
- Test: `backend/tests/test_private_assessments.py`

**Interfaces:**
- Consumes authenticated/anonymous ownership dependencies from Tasks 2–3.
- Produces `create_assessment(owner: OwnerContext, snapshot: dict, db: Session) -> AssessmentRecord`.
- Produces `update_assessment(owner: OwnerContext, assessment_id: int, expected_version: int, snapshot: dict, event: AssessmentEventInput, db: Session) -> AssessmentRecord`.
- Produces `list_user_assessments(user: UserRecord, db: Session, *, cursor: str | None, limit: int) -> AssessmentPage`.
- Produces endpoints under `/api/assessments` for create, update, list, read, export, and delete.

- [ ] **Step 1: Write failing ownership and concurrency tests**

Prove user A cannot list/read/update/export/delete user B's data; anonymous tokens can access only their unclaimed records; identifiers and addresses do not bypass ownership; response bodies do not reveal whether a forbidden ID exists; snapshots are schema/size bounded; meaningful event metadata is recorded without binary/upload contents; stale versions return `409` without mutation; and two-tab stale updates preserve the newer record.

- [ ] **Step 2: Run tests and verify failure**

Run: `cd backend && pytest tests/test_private_assessments.py -q`

Expected: FAIL because assessment APIs do not exist.

- [ ] **Step 3: Implement schemas and the store**

Use an `OwnerContext(user_id: int | None, anonymous_session_id: int | None)` created only by trusted dependencies. Validate a bounded prepared-home snapshot, never arbitrary uploads or base64. Increment `version` in the same conditional update that checks `expected_version`; append one bounded event after successful mutation.

- [ ] **Step 4: Implement private routes and verify tests**

Use cursor pagination and uniform `404` for missing/foreign IDs. Export returns the user's assessment data only. Delete removes private snapshots and upload links and appends a minimized deletion event.

Run: `cd backend && pytest tests/test_private_assessments.py -q`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/app/assessment_store.py backend/app/routers/assessments.py backend/app/assessment_schemas.py backend/app/main.py backend/tests/test_private_assessments.py
git commit -m "feat: add private assessment persistence"
```

### Task 5: Search Logging, Property History, and Safe Public Reuse

**Files:**
- Modify: `backend/app/routers/tracking.py`
- Modify: `backend/app/repositories.py`
- Modify: `backend/app/schemas.py`
- Modify: `backend/app/routers/scoring.py`
- Modify: `frontend/src/api/client.js`
- Test: `backend/tests/test_search_audit.py`
- Test: `backend/tests/test_tracking_privacy.py`

**Interfaces:**
- Consumes owner contexts and assessment store from Tasks 3–4.
- Produces `start_address_search(...) -> AddressSearchRecord`, `complete_address_search(...)`, and `record_assessment_event(...)`.
- Changes tracking payloads to carry an anonymous token in a header and optional `assessmentId`, never client-supplied `userId`.
- Replaces private address-based `/api/tracking/saved-property` behavior with owner-scoped retrieval; reusable public evidence has a separate sanitized response.

- [ ] **Step 1: Write failing search-audit tests**

Assert each attempted search creates a row before provider work, and successful, failed, timed-out, and explicitly abandoned searches receive bounded outcomes and source lists. Verify property discoveries, accepted evidence, certification changes, user edits, and score generation link to the correct assessment and existing query/property/score records.

- [ ] **Step 2: Write failing privacy regression tests**

Create two users at the same address. Assert user B receives reusable public facts only and never user A's `latest_snapshot`, certifications, private provenance, document/photo findings, assessment ID, or score. Assert the unauthenticated endpoint cannot retrieve private legacy snapshots.

- [ ] **Step 3: Run tests and verify failure**

Run: `cd backend && pytest tests/test_search_audit.py tests/test_tracking_privacy.py -q`

Expected: FAIL on missing audit records and unsafe legacy retrieval.

- [ ] **Step 4: Implement start/outcome logging and ownership links**

Create search records before lookup execution, update them in success/error/finally paths, and link existing property queries. Treat page-unload abandonment as best-effort telemetry and expire unfinished searches through retention rather than fabricating an outcome.

- [ ] **Step 5: Harden saved-property retrieval and link scoring**

Owner-scoped private retrieval requires the authenticated user or originating anonymous token. Public reuse returns only an explicit allowlist of public-source fields. When scoring succeeds, link `ScoreRunRecord` to the assessment and append the score event transactionally.

- [ ] **Step 6: Update the client and run tests**

Run: `cd backend && pytest tests/test_search_audit.py tests/test_tracking_privacy.py tests/test_api.py -q`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add backend/app/routers/tracking.py backend/app/repositories.py backend/app/schemas.py backend/app/routers/scoring.py frontend/src/api/client.js backend/tests/test_search_audit.py backend/tests/test_tracking_privacy.py
git commit -m "feat: audit searches and protect property history"
```

### Task 6: Frontend Passwordless Account Flow

**Files:**
- Create: `frontend/src/auth/supabaseClient.js`
- Create: `frontend/src/auth/UserSessionContext.jsx`
- Create: `frontend/src/auth/SaveAccountDialog.jsx`
- Create: `frontend/src/auth/userSession.js`
- Modify: `frontend/src/main.jsx`
- Modify: `frontend/src/api/client.js`
- Modify: `frontend/package.json`
- Modify: `frontend/package-lock.json`
- Test: `frontend/src/userSession.test.js`
- Test: `frontend/src/saveAccountDialog.test.jsx`

**Interfaces:**
- Consumes backend session exchange from Task 2 and claim endpoint from Task 3.
- Produces `UserSessionProvider`, `useUserSession()`, and `SaveAccountDialog`.
- Produces `getOrCreateAnonymousToken(storage, crypto) -> string` and client methods `exchangeUserSession`, `getUserSession`, `deleteUserSession`, and `claimAnonymousSession`.

- [ ] **Step 1: Write failing token/session tests**

Test cryptographically generated token persistence, no regeneration across reload, storage denial fallback for the current tab, no token in URLs/logs, session restoration, sign-out, and generic auth errors.

- [ ] **Step 2: Write failing dialog tests**

Test email input, six-digit OTP input, Supabase `signInWithOtp` and `verifyOtp`, VPSF token exchange, anonymous claim after verification, resend cooldown, generic responses, close/decline behavior, and embedded/PWA-safe operation without redirect dependence.

- [ ] **Step 3: Run tests and verify failure**

Run: `cd frontend && node --test src/userSession.test.js src/saveAccountDialog.test.jsx`

Expected: FAIL because the account modules do not exist.

- [ ] **Step 4: Add the pinned Supabase client and session provider**

Read `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; keep provider tokens only long enough to exchange them for the VPSF cookie; never place service-role credentials in the frontend. Expose session state `loading | anonymous | authenticated | error` and account metadata.

- [ ] **Step 5: Implement the OTP dialog and rerun tests**

Run: `cd frontend && node --test src/userSession.test.js src/saveAccountDialog.test.jsx`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/auth frontend/src/main.jsx frontend/src/api/client.js frontend/package.json frontend/package-lock.json frontend/src/userSession.test.js frontend/src/saveAccountDialog.test.jsx
git commit -m "feat: add optional passwordless sign in"
```

### Task 7: Local/Cloud Save Orchestration and My Scores

**Files:**
- Create: `frontend/src/cloudAssessments.js`
- Create: `frontend/src/CloudSaveStatus.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/AnalysisDraft.jsx`
- Modify: `frontend/src/EvaluationArchive.jsx`
- Modify: `frontend/src/DesktopCalculatorChrome.jsx`
- Modify: `frontend/src/api/client.js`
- Test: `frontend/src/cloudAssessments.test.js`
- Test: `frontend/src/cloudSaveFlow.test.jsx`

**Interfaces:**
- Consumes `useUserSession`, private assessment APIs, `saveAnalysisDraft`, and `saveEvaluation`.
- Produces `mergeLocalAndCloudAssessments(local, cloud) -> MergePlan`, `importLocalArchive(records) -> ImportResult`, and `useCloudAssessment(home, result)`.
- Produces visible states `local`, `saving`, `saved`, and `failed-local-safe`.

- [ ] **Step 1: Write failing merge/import tests**

Test score-run and deterministic-ID deduplication, newest legitimate version selection, duplicate local records, malformed/oversized local entries, per-record import failure, idempotent retry, and preservation of unimported local data.

- [ ] **Step 2: Write failing user-flow tests**

Test anonymous Save Draft opens the optional account dialog but closing it still saves locally; scoring succeeds while auth/cloud is unavailable; authenticated meaningful changes autosave; stale `409` preserves the local draft and reports conflict; My Scores shows browser and owned cloud results only; sign-in claims current-session activity; and retry does not duplicate scores.

- [ ] **Step 3: Run tests and verify failure**

Run: `cd frontend && node --test src/cloudAssessments.test.js src/cloudSaveFlow.test.jsx`

Expected: FAIL because cloud orchestration does not exist.

- [ ] **Step 4: Implement local-first save orchestration**

Always complete the existing local save first. Debounce meaningful authenticated updates, send the current assessment version, and update cloud status only from the matching request. Keep failed/conflicted records local and retry only idempotent operations.

- [ ] **Step 5: Integrate Save Draft, post-score prompt, My Scores, and account controls**

Use approved copy from the spec. Add sign out, export, delete assessment, and delete account entry points. Do not block anonymous scoring or hide existing local archives.

- [ ] **Step 6: Run focused and full frontend tests**

Run: `cd frontend && node --test src/cloudAssessments.test.js src/cloudSaveFlow.test.jsx src/analysisDraft.test.js src/evaluationArchive.test.js`

Run: `cd frontend && npm test --if-present`

Expected: PASS; if no `test` script exists, run `node --test src/*.test.js` and record the exact result.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/cloudAssessments.js frontend/src/CloudSaveStatus.jsx frontend/src/App.jsx frontend/src/AnalysisDraft.jsx frontend/src/EvaluationArchive.jsx frontend/src/DesktopCalculatorChrome.jsx frontend/src/api/client.js frontend/src/cloudAssessments.test.js frontend/src/cloudSaveFlow.test.jsx
git commit -m "feat: save assessments across devices"
```

### Task 8: Protected Admin Search, Assessment, and Signup Views

**Files:**
- Create: `backend/app/admin_cloud_saves.py`
- Modify: `backend/app/routers/admin.py`
- Modify: `backend/app/schemas.py`
- Modify: `frontend/src/admin/AdminDemo.jsx`
- Modify: `frontend/src/api/client.js`
- Test: `backend/tests/test_admin_cloud_saves.py`
- Test: `frontend/src/adminCloudSaves.test.js`

**Interfaces:**
- Consumes ownership/search/assessment models from Tasks 1–5 and existing `require_admin_session`.
- Produces paginated admin routes `/api/admin/address-searches`, `/api/admin/assessments`, `/api/admin/users`, and `/api/admin/assessments/{id}/events`.
- Produces admin tabs `Address Searches`, `Saved Assessments`, and `Users`.

- [ ] **Step 1: Write failing admin API tests**

Verify admin authentication, pagination bounds, date/status/source/account/address filters, failed and abandoned search visibility, property discoveries and event provenance, signup dates/activity/count/status, no raw session tokens/auth codes/provider credentials, and no upload body or signed URL in list responses.

- [ ] **Step 2: Write failing admin UI tests**

Verify all three tabs render loading, empty, populated, pagination, and error states; signups and anonymous ownership are distinguishable; assessment history is lazy-loaded; and sensitive upload inspection is not automatic.

- [ ] **Step 3: Run tests and verify failure**

Run: `cd backend && pytest tests/test_admin_cloud_saves.py -q`

Run: `cd frontend && node --test src/adminCloudSaves.test.js`

Expected: FAIL because APIs and tabs do not exist.

- [ ] **Step 4: Implement bounded admin queries and routes**

Default to newest-first, maximum 100 rows per page, and summary projections that omit large snapshots. Event detail returns bounded metadata; a separate future audited action is required for sensitive upload access.

- [ ] **Step 5: Implement admin tabs and rerun tests**

Run: `cd backend && pytest tests/test_admin_cloud_saves.py -q`

Run: `cd frontend && node --test src/adminCloudSaves.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add backend/app/admin_cloud_saves.py backend/app/routers/admin.py backend/app/schemas.py frontend/src/admin/AdminDemo.jsx frontend/src/api/client.js backend/tests/test_admin_cloud_saves.py frontend/src/adminCloudSaves.test.js
git commit -m "feat: add cloud save admin reporting"
```

### Task 9: Retention, Export, and Privacy Deletion

**Files:**
- Create: `backend/app/privacy_lifecycle.py`
- Create: `backend/app/routers/privacy.py`
- Modify: `backend/app/main.py`
- Modify: `backend/app/config.py`
- Create: `backend/scripts/cleanup_private_saves.py`
- Test: `backend/tests/test_privacy_lifecycle.py`

**Interfaces:**
- Consumes private assessment/user models and ownership dependencies.
- Produces `delete_assessment_private_data(...)`, `delete_user_private_data(...)`, and `cleanup_expired_records(now: datetime, db: Session) -> CleanupSummary`.
- Produces user routes `GET /api/user/export`, `DELETE /api/user/account`, and assessment deletion integration.
- Produces an idempotent CLI entry point suitable for a Render cron job.

- [ ] **Step 1: Write failing lifecycle tests**

Use fixed clocks to verify 90-day anonymous cleanup, one-year audit minimization, active-user preservation, idempotent reruns, private snapshot/upload deletion, score ownership removal, account email/provider/token anonymization, and preservation of a minimized non-identifying deletion event. Include the Review Focus case where historical admin events cannot reveal deleted identity or content.

- [ ] **Step 2: Run tests and verify failure**

Run: `cd backend && pytest tests/test_privacy_lifecycle.py -q`

Expected: FAIL because lifecycle services do not exist.

- [ ] **Step 3: Implement transactional deletion and cleanup**

Delete files only after resolving and validating paths under the configured private storage root. Database mutations and audit minimization are transactional; failed file deletion is recorded for retry without claiming full success.

- [ ] **Step 4: Add export/account routes and cleanup script**

Export only the current user's bounded JSON data. Account deletion revokes every user session before returning success. The cleanup script prints counts only, never addresses, emails, tokens, or snapshots.

- [ ] **Step 5: Rerun tests**

Run: `cd backend && pytest tests/test_privacy_lifecycle.py tests/test_private_assessments.py -q`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add backend/app/privacy_lifecycle.py backend/app/routers/privacy.py backend/app/main.py backend/app/config.py backend/scripts/cleanup_private_saves.py backend/tests/test_privacy_lifecycle.py
git commit -m "feat: add private save lifecycle controls"
```

### Task 10: Deployment Configuration, End-to-End Verification, and Rollout Gate

**Files:**
- Modify: `render.yaml` if present, otherwise document Dashboard changes in `docs/deployment/private-cloud-saves.md`
- Create: `docs/deployment/private-cloud-saves.md`
- Modify: `backend/.env.example`
- Create: `frontend/.env.example`
- Test: `backend/tests/test_cloud_save_configuration.py`
- Test: `frontend/src/cloudSaveConfiguration.test.js`

**Interfaces:**
- Consumes all prior tasks.
- Produces a disabled-by-default `USER_AUTH_ENABLED` rollout, Render environment-variable checklist, Supabase redirect/origin configuration, migration/rollback procedure, cleanup schedule, and smoke-test checklist.

- [ ] **Step 1: Write failing configuration tests**

Assert production refuses to enable user auth without Supabase URL/audience/JWKS configuration and secure frontend variables; service-role secrets are rejected from frontend configuration; allowed origins include `https://app.valuepersquarefoot.com`; and disabled mode leaves anonymous calculator behavior intact.

- [ ] **Step 2: Run tests and verify failure**

Run: `cd backend && pytest tests/test_cloud_save_configuration.py -q`

Run: `cd frontend && node --test src/cloudSaveConfiguration.test.js`

Expected: FAIL on missing rollout validation/documentation.

- [ ] **Step 3: Add deployment configuration and runbook**

Document Supabase project setup, OTP email template, allowed redirect/origin values, Render secrets, database backup, migration command, cleanup cron, feature-flag enable/disable, rollback, monitoring, and account deletion verification. Never commit real keys.

- [ ] **Step 4: Run full automated verification**

Run: `cd backend && pytest -q`

Run: `cd frontend && node --test src/*.test.js`

Run: `cd frontend && npm run build`

Expected: all tests and production build pass; only documented pre-existing warnings remain.

- [ ] **Step 5: Run preview end-to-end checks**

Verify desktop, mobile, embedded calculator, and installed PWA flows for anonymous completion, optional OTP, same-browser claim, cross-device My Scores, local fallback during forced API failure, sign out, export, deletion, and admin visibility. Attempt cross-user access by assessment ID and address and confirm uniform denial/no private disclosure.

- [ ] **Step 6: Obtain independent security-focused review**

Request review specifically for authentication exchange, cookie settings, ownership predicates, claim transaction, address-based data reuse, deletion, migration safety, and secret handling. Resolve every Critical and Important finding before deployment.

- [ ] **Step 7: Commit**

```bash
git add render.yaml docs/deployment/private-cloud-saves.md backend/.env.example frontend/.env.example backend/tests/test_cloud_save_configuration.py frontend/src/cloudSaveConfiguration.test.js
git commit -m "docs: prepare private save rollout"
```

- [ ] **Step 8: Deploy behind the disabled feature flag and validate health**

Push to GitHub, let the existing Render services auto-deploy, confirm migrations and health checks, then enable internal testers only. Do not enable production-wide until save failures, duplicate imports, OTP delivery, claim failures, and unauthorized-access responses have been reviewed.


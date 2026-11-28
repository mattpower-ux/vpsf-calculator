# VPSF Calculator

This repository is organized as a staged full-stack project for the Value Per Square Foot calculator.

## Structure

- `frontend/` contains the Vite/React calculator and native admin editor.
- `backend/` contains the FastAPI service for ingestion, OCR, scoring, recommendations, leads, and admin APIs.

The frontend design should remain as intact as possible while backend capabilities are added behind it.

## Local Development

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Backend:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:ADMIN_PASSWORD = "a unique local-only password"
uvicorn app.main:app --reload
```

## Backend Roadmap

The backend is intentionally split around durable boundaries:

- `app/adapters/`: licensed listing providers such as MLS, Zillow, Realtor.com, and Redfin.
- `app/ocr/`: listing-sheet photo/PDF extraction.
- `app/scoring/`: VPSF score calculation.
- `app/products/`: persistent product recommendation catalog.
- `app/routers/`: public API endpoints for frontend and admin use.

Do not scrape listing providers by default. Provider adapters should be wired to licensed APIs once credentials and terms are available.

## Deployment

### Property and permit sources

RentCast supplies property records; PermitStack supplies permit history. ATTOM's endpoint is retired (HTTP 410) and the calculator no longer calls it. Historical ATTOM snapshots remain readable.

Set `PERMIT_STACK_API_KEY` only on the backend. `PERMIT_STACK_MONTHLY_LIMIT` defaults to 100 upstream requests per UTC month for the initial rollout; this is a VPSF guardrail, separate from the shared account's daily allowance. Matching results cache for 24 hours; empty results cache for one hour. Each lookup requests at most 25 records in one page and checks the normalized street address, state, and ZIP before keeping evidence. Partial searches are labeled. Coverage varies by jurisdiction, and an empty result does not establish that no work occurred.

Permit history is retained as supporting evidence, not automatically converted to installed features, replacement ages, or score credits. Issued and cancelled permits cannot demonstrate completed work. Public integration status reports configuration and VPSF usage without exposing credentials. New cache and usage tables are added on startup.

The default deployment path is GitHub plus Render.

`render.yaml` defines:

- `vpsf-api`: FastAPI backend service from `backend/`.
- `vpsf-calculator`: static frontend service from `frontend/`.
- `vpsf-api` stores data in SQLite on the `/var/data` persistent disk.

Set `ADMIN_PASSWORD` as a secret on the existing `vpsf-api` service before deploying this version. Render ignores new `sync: false` variables when updating an existing Blueprint, so the manifest alone does not enable admin login. The old literal passcode no longer works. Admin login issues an eight-hour session; rotating the password immediately invalidates existing sessions.

The backend creates new scoring model, draft, audit, session, and walkability-cache tables on startup. It seeds the current VPSF rules only when no scoring model exists. A deployment does not publish draft changes. Every score run retains its model version and input snapshot; previewing a draft does not save a score run. Before rollout, back up `/var/data/vpsf.db`; to recover from a bad model, publish a corrected draft or restore the database backup. Never delete historical scoring-model rows to roll back a score.

### Cost-estimator persistence and recovery

The native remodeling estimator uses the same persistent Render disk:

- `/var/data/vpsf.db` stores published cost catalogs, the working draft, publication history, and estimate audit records.
- `/var/data/cost-estimator/sources` stores reviewed source documents retained by the cost-catalog administrator.
- `/var/data/backups` is the required production destination for application-created SQLite backups.

Startup seeds the bundled cost catalog only when its version is absent and creates a draft only when no draft exists. It does not overwrite a published catalog, administrator edits, or estimate history. Before publishing cost changes or performing a risky deployment, call `backup_cost_database(DATABASE_URL, Path('/var/data/backups'))` from `app.costs.backup`. The helper uses SQLite's online backup API, producing a timestamped, readable database without copying a live database file.

To restore, stop writes to the web service, preserve the current `/var/data/vpsf.db`, validate the selected backup with SQLite, and replace the database from that verified backup before restarting the service. Export a backup through Render SSH/SCP from `/var/data/backups/<backup-name>.sqlite3`; do not export the live database file. Render disk snapshots are useful infrastructure protection, but they are not the documented SQLite restore procedure and do not replace an application-created backup.

To test locally, open `http://localhost:5173/?admin=true`, sign in with `ADMIN_PASSWORD`, and select **Scores and Weighting**. Save a draft, compare a saved property, then publish only after the seven pillar budgets total 1,000. New optional homeowner fields appear after publication. EPA National Walkability Index factors are present but initially inactive; retiring the legacy WalkScore factor and activating EPA factors requires a separate reviewed publication.

Do not use OpenAI Sites unless Matt explicitly says: "use OpenAI Sites."

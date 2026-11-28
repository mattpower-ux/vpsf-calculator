# VPSF Remodeling Cost Estimator Design

## Purpose

Replace the Future Cost Exposure page's `Local quote needed` and `Cost unestimated` dead ends with useful, homeowner-facing planning ranges. The estimator will cover every active VPSF recommendation and the major systems already shown in Future Cost Exposure. It will run behind the existing interface and return low, typical, and high installed-cost ranges with transparent assumptions and confidence.

The first release is a planning tool, not a contractor bid. It will localize estimates with broad state or metro factors. It will not attempt ZIP-level precision or cover unrelated general remodeling such as kitchen and bathroom redesigns.

## Design principles

1. Always return a useful planning range when an approved broad fallback exists.
2. Missing information widens the range and lowers confidence; it does not become zero cost or a dead end.
3. Keep source provenance, assumptions, and model versions auditable.
4. Avoid false precision. Present ranges and confidence instead of a single authoritative price.
5. Build an independent catalog from permissible sources. Public estimators may inform workflow and methodology, but VPSF will not copy proprietary cost tables or use hidden third-party APIs.
6. Keep the estimator isolated from scoring. Cost estimates do not award VPSF points.

## Competitive patterns adopted

Public estimators demonstrate several useful patterns:

- Unit cost multiplied by project quantity and geographic adjustment.
- Property facts and photos used to infer project scope.
- Low, typical, and high outputs rather than one fixed number.
- Labor and material components shown separately.
- Confidence or uncertainty tied to evidence quality.

VPSF will implement those patterns with its own versioned data, formulas, and sources. Homewyse and comparable tools are references for interaction patterns only, not data sources to reproduce wholesale.

## Architecture

The recommended architecture is a versioned backend cost catalog with a deterministic estimation engine.

- Human-editable CSV files seed and update the catalog.
- Validated, published versions live in the existing SQLAlchemy database.
- A FastAPI endpoint accepts home facts and recommendation IDs and returns complete estimates.
- The React application renders the returned estimates but does not perform the authoritative calculations.
- The existing `frontend/src/futureCosts.js` model is expanded with a minimal, versioned national fallback catalog during migration. It remains a temporary outage fallback rather than an authoritative estimator.

The database is the production source of truth. CSV is an editorial and import format, not a live production dependency.

## Persistence on Render

The production API already stores SQLite at `/var/data/vpsf.db` on the service's 1 GB Render persistent disk. The estimator will use the same database and mount.

Persistent paths:

- `/var/data/vpsf.db`: published and draft cost catalogs, regional factors, source metadata, and estimate audit records.
- `/var/data/cost-estimator/sources/`: permitted reports and editorial source snapshots, organized by source and publication date.
- `/var/data/backups/`: application-consistent SQLite backups.

Repository CSV seed files remain available to the deployed application. Because Render disks are unavailable during builds, pre-deploy commands, and one-off jobs, startup code—not a build or pre-deploy step—imports a seed version only when the database does not already contain it.

Render disk snapshots are disaster recovery, not the SQLite restore workflow. Backups must use SQLite's backup mechanism, and a later operational task may copy them off-service. The attached disk keeps the API single-instance and prevents zero-downtime deployments; this is consistent with the existing VPSF deployment.

## Data model

### CostCatalogVersion

- Stable version identifier
- Publication and review dates
- Status: draft, published, retired
- Methodology and currency basis
- Inflation/base-year description
- Actor and publication timestamp

Published versions are immutable. Only one version is active at a time.

### CostItem

- Stable cost-item ID
- VPSF recommendation/action IDs
- Pillar and category
- Homeowner-facing project name
- Unit type, such as square foot, opening, fixture, ton, device, linear foot, or whole-home project
- Quantity-rule ID and parameters
- Low, typical, and high material unit costs
- Low, typical, and high labor hours or labor costs
- Fixed project costs and minimum charge
- Complexity and contingency policy
- Expected service-life range when applicable
- Included work and exclusions
- Broad fallback project range
- Active flag

A recommendation can map to several cost items. For example, heat-pump installation can include equipment, standard installation, electrical work, permit allowance, and optional distribution work.

### RegionalFactor

- State or metro identifier
- Human-readable region name
- Material multiplier
- Labor multiplier or trade-specific labor multipliers
- Effective and review dates
- Source IDs
- Approved fallback region

The first release uses state or metro factors. ZIP codes are used only to resolve the broad region.

### CostSource

- Stable source ID
- Publisher and title
- URL or relative persistent-document path
- Publication, access, and review dates
- Applicable cost-item IDs
- Licensing/use note
- Checksum for persistent documents
- Editorial notes

### EstimateAudit

- Estimate ID and timestamp
- Catalog version
- Sanitized property identity or property record ID
- Input snapshot needed to reproduce the calculation
- Recommendation IDs
- Calculation output and assumptions
- Region and confidence

Audits do not store uploaded documents or unnecessary personal data.

## Estimation model

For each assembly, the engine calculates:

```text
material subtotal = derived quantity × material unit cost × material region factor
labor subtotal = labor hours × labor rate × labor region factor
installed range = material subtotal + labor subtotal + fixed costs + complexity/contingency allowance
```

The engine evaluates low, typical, and high bands independently and rounds results outward to homeowner-appropriate increments. It must never return negative, nonfinite, or reversed ranges.

### Quantity hierarchy

1. Documented homeowner or verified record quantities.
2. Other property-record facts.
3. A labeled proxy derived from known home characteristics.
4. An approved national project-size fallback.

Each fallback step lowers confidence and usually widens the range.

### Initial quantity rules

- Roof: floor area, stories, pitch, overhang, and complexity proxy.
- Siding and exterior envelope: exterior wall-area proxy from floor area, stories, and home shape.
- HVAC: floor area, climate region, system type, zones, capacity when known, and distribution condition.
- Water fixtures: bathroom and fixture counts.
- Windows, impact glazing, and shutters: documented count or home-size opening proxy.
- Insulation and air sealing: envelope-area proxy and current condition.
- Flood, wildfire, wind, indoor-health, and mobility measures: assembly-specific quantities such as openings, linear feet, devices, equipment units, or whole-home projects.

Quantity rules are named, testable functions rather than arbitrary formulas stored in CSV.

## Confidence

Every estimate receives a homeowner-facing confidence label:

- **High**: core scope and quantity are documented or verified.
- **Medium**: key property facts are known, with limited proxies.
- **Preliminary**: broad fallback or several inferred quantities are required.

Confidence is not a statistical guarantee. The response lists the assumptions that lowered it and identifies one or two questions that would most improve accuracy.

## API

### `POST /api/cost-estimates`

Input:

- Current home facts in the established property-input shape
- Recommendation/action IDs
- Location fields needed to resolve the broad region
- Optional homeowner quantity or scope corrections

Output:

- Catalog version and estimate timestamp
- Region name and regional-factor basis
- Estimate per recommendation and assembly
- Low, typical, and high installed-cost totals
- Labor and material components
- Quantity, unit, and quantity basis
- Confidence and confidence reasons
- Included work, exclusions, and assumptions
- Source metadata and review dates
- Questions that would improve accuracy
- Fallback status when applicable

The endpoint is deterministic for the same catalog version and normalized input.

## Coverage guarantee

The first published catalog must cover every recommendation emitted by all seven VPSF pillars plus the major-system replacements shown in Future Cost Exposure.

Every active recommendation must have either:

- a specific cost assembly, or
- an approved broad fallback assembly.

Startup and publication validation fail if this invariant is not met. New recommendations cannot silently create a cost-unavailable state.

## Catalog administration

An authenticated admin workflow will accept a reviewed CSV and support:

1. Upload and parse.
2. Validate without changing production.
3. Preview changed ranges and coverage.
4. Publish atomically as a new immutable version.
5. Retire an older version without deleting its audit history.

Validation rejects:

- Missing recommendation coverage or regional fallbacks
- Duplicate or unknown IDs
- Missing sources and review dates
- Invalid units, formulas, or ranges
- Negative or nonfinite values
- Low/typical/high ordering errors
- Unsupported quantity rules
- Implausibly large changes without an explicit editorial acknowledgment

## Homeowner presentation

The Future Cost Exposure page will replace dead-end copy with:

- `Estimated planning range: $X–$Y`
- A visually secondary typical value
- State or metro pricing basis
- High, medium, or preliminary confidence
- Included work and important exclusions
- Home facts and proxies used
- One or two prompts that would improve accuracy
- Expandable estimate details and sources

The interface may still advise obtaining contractor bids before purchase, but this is a caveat rather than the result. `Local quote needed` and `Cost unestimated` will no longer be primary outputs.

## Failure and fallback behavior

- If the endpoint or database is unavailable, the frontend uses the minimal national fallback catalog in `futureCosts.js` and labels the result as preliminary fallback data. The fallback must include broad ranges for unknown system types and every displayed major replacement.
- Missing details never become zero-dollar estimates.
- If a recommendation lacks a usable assembly despite validation, the API returns an explicit internal coverage error and the frontend uses the approved fallback—not an empty card.
- Invalid catalog versions cannot be published or activated.
- Estimate audit failures must not block returning an estimate; they are logged and surfaced operationally.

## Migration

1. Add backend catalog schemas, seed data, validation, storage, and calculation engine.
2. Add the cost-estimate endpoint and API client.
3. Seed complete coverage for active recommendations and major replacements.
4. Update Future Cost Exposure to prefer backend estimates while retaining the frontend fallback.
5. Validate production behavior and remove dead-end copy.
6. Remove the frontend authoritative model only after the backend has complete, monitored coverage. Retain only the small, versioned broad fallback needed for temporary API outages.

## Testing and acceptance criteria

### Automated tests

- Unit tests for every quantity rule, multiplier, confidence rule, and rounding rule.
- Catalog validation and immutable-version tests.
- Coverage tests against every active VPSF recommendation.
- Regional resolution tests covering state, metro, and fallback behavior.
- Property scenarios for small and large homes, sparse and complete evidence, and every cost category.
- API contract, deterministic output, and database round-trip tests.
- Regression tests proving unknown equipment returns a preliminary broad range rather than a dead end.
- UI tests proving `Local quote needed` and `Cost unestimated` no longer appear as results.
- Fallback tests for unavailable API and invalid backend responses.

### Editorial validation

- Compare representative estimates with public calculators and available contractor examples without importing proprietary data.
- Review outliers and document accepted differences in scope.
- Confirm each source's permitted use and review date.

### Acceptance criteria

- Every active recommendation and major replacement returns a low, typical, and high planning range.
- The response identifies its catalog version, regional basis, confidence, assumptions, and sources.
- Sparse home data produces wider, preliminary ranges instead of empty estimates.
- Published catalog updates are atomic and reproducible.
- Durable database and source files live beneath `/var/data` in production.

## Deferred work

- ZIP-level cost localization
- Live contractor-market pricing
- General kitchen, bathroom, addition, and flooring remodeling outside VPSF recommendations
- Automated price scraping from proprietary calculators
- Resale-value and operating-savings projections, which should use separate models and sources
- Horizontal scaling or migration to managed Postgres


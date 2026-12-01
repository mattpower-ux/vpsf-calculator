# VPSF admin audit — December 1, 2026

## Verified behavior

Live admin is at `https://app.valuepersquarefoot.com/?admin=true` (not `/admin`). A fresh sign-in loaded Scores and Weighting with all seven pillar budgets and published history. All six scoring read endpoints returned HTTP 200. The original intermittent scoring load failure was not reproduced; the all-or-nothing loader and generic error conceal which request failed.

Certifications reproducibly failed in the custom-domain browser. Its separate API fallback selected localhost unless the page hostname ended in onrender.com. The shared client correctly selects the hosted API for production.

The published catalog and saved certification library both contain certifications-v3 with matching program IDs, editions and levels: WaterSense, ENERGY STAR, Indoor AirPlus, LEED, NGBS, Phius/Passive House Institute, FORTIFIED and Wildfire Prepared Home. The saved scoring draft (revision 3 at audit time) has no certificationLibraryVersion. It requires explicit rebase and preview before publication. No production weights, drafts, libraries or inquiry records were changed during this audit.

Admin reads use stored database records, not new AI generation. The certification store also caches validated library payloads. The main unnecessary work was remounting and fetching sections each time navigation changed.

## Changes in this patch

- Retain visited admin sections in memory for the authenticated session. Navigation retains loaded data, filters and drafts, without repeating initial requests. Unvisited sections are not fetched. Browser reload starts a fresh session view; this is not persistent/offline storage.
- Explicit Refresh data for shared property/product records; existing scoring, library and inquiry refresh controls remain available. Save/publish flows update their local records. Certification publication refreshes cached scoring if clean, or marks it stale without overwriting dirty edits.
- Route certification admin through the shared production API resolver.
- Add scoring-load retry, clear old loading errors and confirm before discarding scoring edits on reload. Warn before browser exit with an unsaved scoring draft.
- Show stale certification linkage on scoring drafts and disable publication until reconciled. Keep existing server revision checks and rebase safeguards.
- Explain multiple certifications and nonduplicated feature credit in the admin library. Filter supported ENERGY STAR/LEED programs from obsolete missing-input suggestions using the current published library.
- Remove inert header Export/Save Changes buttons; use working page-specific actions.

## Remaining audit findings

| Priority | Area | Evidence and required follow-up |
|---|---|---|
| High | Dashboard | `AdminDemo.jsx:Dashboard` hardcodes 129 properties, 416 views, 82 leads, 564 average score, growth percentages and editorial signals. Replace with database aggregates with date ranges; do not present these as real analytics. |
| High | Product weighting | `BrandWeighting.updateWeight` optimistically changes the UI and only logs failed saves. Add visible pending/error state, rollback and per-product serialization. Delete removes only local state; it does not change the database. |
| Medium | Product controls | Search has no handler; Add Product has no handler. Manufacturer visibility percentages are hardcoded despite explanatory text claiming a calculation. |
| Medium | Users / Settings | Users contains static demo records and an inert CSV control; Settings is explicitly a placeholder. No real user-management integration exists here. |
| Medium | Funnel tracking | `App.jsx:SCREEN_LABELS` ends at screen 28; newer analysis screens 29 and 30 are stored/displayed as Unknown. Historical records will need a display fallback as well as corrected future tracking. |
| Medium | Reports | The working report page covers manufacturer inquiries (two nondemo rows during audit), not print/email report delivery activity. Add a separately scoped report-delivery view if required; do not confuse print recipients with product-inquiry consent. |
| Medium | Error isolation | Scoring depends on six successful reads; optional history/candidates/property list failures can blank the editor. Admin bootstrap logs users out for any shared-data error, not just expired authentication. Separate authentication from transient service failures. |
| Medium | Saved drafts | The production scoring draft predates current certification rules. The patch surfaces this rather than silently replacing custom weights or publishing it. |
| Low | Naming and duplication | Products includes the same priority manager as Brand Weighting; product filters still use Ownership while the score pillar is Financial Risk. Clarify catalog taxonomy versus scoring taxonomy. |

Eco-Tips loaded 28 published records; manufacturer inquiry reporting loaded successfully. Live write actions, CSV contents, every editorial validation branch and mobile admin layout were not exercised in this read-only audit.

## Verification

Regression browser script: `scripts/check-admin-cache.cjs` against a production preview with mocked API records. Covers the production API host, initial loading failure and retry, retained unsaved state, request reuse on navigation, explicit refresh and stale-draft publication blocking. It was run before fixes and reproduced state loss, duplicate reads and the localhost API bug.

Frontend: 368 tests passed. Backend targeted certification/candidate/publication checks: 42 passed; certification API integration checks: 4 passed. Production frontend build passed (existing bundle-size advisory remains).

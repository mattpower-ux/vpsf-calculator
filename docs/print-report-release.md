# Print reports and multiple certifications — November 30, 2026

Print Options beside VPSF Score Overview offers a scorecard or full report. Both require an email address. The API generates a bounded PDF using its own template, sends that exact PDF as an attachment, and returns it for preview, printing, opening, or downloading. Failed delivery keeps the report gated and offers retry. The legacy report download uses the same flow.

The full report includes pillar scores, evidence completeness, recommendations, supporting findings, and certification notes. The print layout extends the existing green and teal palette; see print-report-design-review.md for visual evidence and limits.

The opening certification question accepts multiple programs with independent editions and levels. Duplicate programs are disabled; incomplete choices block continuation; rows can be removed. None known remains available.

Validation: 357 frontend tests and 701 backend tests passed; production build passed. Desktop and mobile local browser checks covered required email, delivery failure/retry, both formats, print controls, multiple certification selection, independent pathways, duplicate prevention, removal, and None known. SMTP was mocked; no real email was sent during tests. Existing Vite large-chunk warning remains.

Regression cleanup: cost catalog history has deterministic ordering when timestamps tie, placing the active catalog first within that timestamp. Photo-provider tests now assert the existing homeowner/upload provenance fields.

Operations: report delivery uses SMTP_HOST, SMTP_PORT, SMTP_USERNAME, SMTP_PASSWORD, SMTP_USE_TLS, and ALERT_EMAIL_FROM from the existing notification settings. GET /api/reports/status reports whether host and sender are configured; it does not verify credentials or inbox delivery. POST requests have a 250 KB limit, fixed schema, and process-local per-IP/per-recipient throttles. Multiple service instances do not share throttle state.

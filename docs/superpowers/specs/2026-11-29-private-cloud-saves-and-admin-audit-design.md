# Private Cloud Saves and Admin Audit Design

**Date:** 2026-11-29  
**Status:** Approved design, pending implementation plan

## Purpose

VPSF must continue to let a visitor search for a property, complete an assessment, and generate a score without creating an account. A visitor who wants durable, cross-device access may optionally verify an email address. Once verified, only that user may see or change the searches, drafts, property details, and scores associated with the account.

Administrators need a complete operational record of address searches, property data gathered or added during an assessment, saved assessments, and verified signups. Administrative logging does not make private assessment data visible to other users.

## Success Criteria

- Anonymous visitors can use the calculator without signing in.
- Completed scores and drafts remain available locally when cloud saving is not enabled or temporarily fails.
- Email verification lets a user claim eligible activity from the same anonymous browser session and access it across devices.
- Users can retrieve and change only assessments owned by their verified account.
- Every address search, including failed or abandoned searches, appears in the protected admin interface.
- Property discoveries, user-entered details, certification choices, evidence findings, edits, and scores are associated with the correct search and assessment in the admin interface.
- Verified signups and account activity appear in the protected admin interface.
- IP addresses are never used as user identity or authorization.
- Existing address-based retrieval cannot disclose another user's private assessment.

## Identity and Authentication

### Anonymous use

The browser creates a cryptographically random anonymous session token. The server stores only a one-way digest of that token and associates it with anonymous searches and assessment activity. The raw token remains in the browser and is sent over HTTPS when required.

An anonymous session is not an account. It may be used to correlate activity from the same browser, but it must not authorize access from another browser or user.

### Optional verified account

Cloud saving uses passwordless email verification through Supabase Auth. The preferred interface is a six-digit one-time code because it behaves predictably in the desktop site, embedded calculator, mobile browser, and installed PWA. Returning users follow the same email-and-code flow and do not need a password.

The VPSF backend treats the verified Supabase user identifier as the authoritative `user_id`. Email addresses are account attributes, not authorization keys. API requests use a secure authenticated session; the backend validates the session and enforces ownership on every private read or mutation.

The sign-in response must not disclose whether an email address already has an account. Verification codes are short-lived, single-use, rate-limited, and handled by the authentication provider. Administrative authentication remains separate from ordinary user authentication.

### IP addresses

IP addresses may be used transiently for abuse prevention and rate limiting. They must not be used to identify a user, group records into an account, claim anonymous records, or grant access to saved data. Persistent IP collection is outside this feature's scope.

## Save Experience

### Anonymous visitor

- **Save draft** opens a prompt explaining that email verification provides cross-device saving.
- **Generate VPSF Score** generates the score without requiring an account. The completed score is saved in the browser archive immediately.
- After scoring, the interface says: “Your score is saved on this device. Verify your email to protect it and access it anywhere.”
- **My Scores** shows browser-local results and offers sign-in for cloud-saved assessments.
- Declining or closing the prompt never blocks calculator use.

### Verified user

- Searches, drafts, meaningful assessment changes, and completed scores save automatically to the server.
- The interface displays `Saving…`, `Saved`, or `Couldn’t save—stored on this device` as appropriate.
- **My Scores** loads only assessments owned by the authenticated user and merges any eligible browser-local records.
- The account menu provides sign out, data export, assessment deletion, and account deletion.

### Local fallback

The current browser draft and completed-evaluation archive remain in place. Cloud-save failure must not destroy or overwrite a valid local record. The client retries safe idempotent writes when connectivity returns.

## Anonymous Session Claiming

After successful email verification, the browser may ask the backend to claim records associated with its anonymous session token. Claiming follows these rules:

1. The authenticated user and valid raw anonymous token must be present in the same request.
2. The backend compares the token digest and claims only unowned records associated with that session.
3. Records already owned by a different user are never reassigned.
4. The claim transaction is atomic and idempotent.
5. Replaying a code or claim request cannot duplicate assessments.
6. Entering an email address without possession of the anonymous token cannot claim browser activity.

Browser-local evaluation records use stable score-run identifiers or deterministic client identifiers for deduplication. A local record that already exists in the account is not uploaded again.

## Data Model

The implementation plan may adapt names to established repository conventions, but the following ownership boundaries are required.

### Users

- `id`: internal or provider-backed stable user identifier
- `auth_provider_id`: unique Supabase user identifier
- `email`: normalized verified email
- `status`: active, disabled, or deletion-pending
- `created_at`, `verified_at`, `last_activity_at`
- privacy/deletion timestamps where applicable

### Anonymous sessions

- `id`
- `token_digest`: unique one-way digest; never store the raw token
- `created_at`, `last_activity_at`, `claimed_at`
- nullable `claimed_by_user_id`

### Address searches

One record is created at the beginning of every search attempt.

- `id`
- nullable `user_id`
- nullable `anonymous_session_id`
- submitted and normalized address components
- started/completed timestamps
- status and failure category
- providers and evidence sources attempted
- property/query identifiers created by the lookup
- lookup metadata that excludes secrets and raw third-party credentials

Failed, abandoned, and successful searches are retained for administrative analysis under the retention policy.

### Assessments

- `id`
- nullable `user_id`
- nullable `anonymous_session_id`
- related address-search and property identifiers
- current draft snapshot and analysis level
- status: anonymous, draft, scored, archived, deleted, or equivalent
- created, updated, and last-saved timestamps
- optimistic-concurrency version or equivalent conflict protection

Private assessment content includes homeowner answers, selected certifications, uploaded evidence findings, private listing imports, and score history. It must always be protected by ownership checks.

### Assessment events

Versioned events provide the administrative history of meaningful changes without requiring every autosave keystroke to become a row.

- assessment and actor identifiers
- event type
- timestamp
- changed field names and bounded before/after metadata where appropriate
- evidence provenance and source category
- score-run reference
- redaction marker for deleted private content

Events include property facts discovered, listing/document/photo findings accepted, certification selections, user-confirmed changes, scores generated, claims, exports, and deletions. Uploaded binary files and full sensitive document contents are not copied into the event log.

### Existing property and score records

Existing property-query, property-detail archive, property, and score-run records should be linked to the owning assessment rather than duplicated. Schema changes must preserve existing production records and use an explicit migration with backup and rollback verification.

## Authorization and Privacy Boundaries

- A user-scoped endpoint derives `user_id` from the authenticated session, never from request JSON.
- Reads, updates, exports, and deletions require `record.user_id == current_user.id`.
- Anonymous reads or writes require possession of the corresponding anonymous token and may operate only on unclaimed records.
- Knowing a property address, score-run ID, query ID, or assessment ID never grants private access.
- Address-level public evidence may be cached and reused, but private answers, uploads, certification selections, and scores are not shared between users.
- The existing unauthenticated saved-property lookup must be restricted to safe public-source facts or replaced with an ownership-aware endpoint before cloud saves launch.
- Uploaded files use private storage and signed, short-lived access URLs. Admin access to sensitive uploads is deliberate and audited.
- User and admin endpoints apply rate limits, input bounds, CSRF protections appropriate to the chosen session mechanism, and security event logging.

## Admin Interface

The existing protected admin area gains three primary views.

### Address Searches

Shows every attempted search with timestamp, normalized address, anonymous or verified ownership state, lookup outcome, sources attempted, property data discovered, and associated assessment. Filters include date, status, source, account state, and address.

### Saved Assessments

Shows the current property snapshot, assessment completeness, analysis level, certifications, provenance, score history, meaningful change timeline, save failures, and account/anonymous ownership state. Admins can inspect bounded metadata by default; sensitive uploads require a separate audited action.

### Users

Shows verified email, signup and verification dates, last activity, assessment count, account status, and deletion state. Admin controls may disable access or initiate the approved deletion workflow, but must not impersonate a user or silently transfer ownership.

All admin access continues to require separate administrative credentials. Admin queries are paginated and avoid loading large snapshots or files until requested.

## Retention and Deletion

- Anonymous abandoned searches and related unclaimed details: 90 days.
- Verified user-owned assessments: retained until the user deletes the assessment or account.
- Security and administrative audit events: one year, with private content minimized.
- Deleted assessments: remove private snapshots and uploads; retain only an anonymized event sufficient to demonstrate deletion and maintain aggregate operational reporting.
- Deleted accounts: remove or irreversibly anonymize email and other identity fields, delete private assessments and uploads, and retain only minimized non-identifying operational aggregates where legally and operationally justified.

Retention cleanup must be automated, observable in admin operations, and safe to rerun.

## API Responsibilities

Exact routes are an implementation-plan concern, but the backend must provide bounded operations for:

- starting and updating an anonymous session
- logging an address-search attempt and outcome
- creating/updating an anonymous or user-owned assessment
- requesting and confirming passwordless authentication through the chosen provider flow
- atomically claiming an anonymous session after verification
- listing, reading, exporting, and deleting the current user's assessments
- merging local archive records idempotently
- listing paginated admin searches, assessments, users, and audit history
- enforcing retention cleanup

Responses must use generic authentication messages, stable error codes, bounded payloads, and no secret/provider-token disclosure.

## Failure Handling

- Authentication email failure leaves local records intact and gives a retry message.
- Cloud-save failure preserves the newest valid local snapshot and displays local-only status.
- Conflicting updates use version checks; the server must not silently overwrite a newer assessment.
- Claim retries return the same ownership result without duplicate records.
- Invalid or expired sessions require re-verification but do not delete local data.
- Admin logging failure must not fabricate success. Search and assessment APIs should use transactions so the primary state and required audit state remain consistent.
- Provider outages remain distinguishable from VPSF persistence failures in admin reporting.

## Migration and Rollout

1. Add ownership and audit tables/columns using a backed-up production migration.
2. Protect or narrow unauthenticated address-based saved-property retrieval.
3. Add server-side save APIs behind a disabled feature flag.
4. Integrate Supabase passwordless verification in development and preview environments.
5. Add optional sign-in and local/cloud merge UI.
6. Expose admin search, assessment, and signup views.
7. Run migration and authorization tests against a production-like database copy.
8. Enable saving for internal testers, then a small percentage of production traffic.
9. Monitor claim failures, save failures, auth delivery, duplicate rates, and unauthorized-access responses before full rollout.

Existing anonymous production records are not retroactively assigned by email or address. They may be claimed only when the same browser presents a valid anonymous session token after verification.

## Testing Requirements

### Authorization

- One user cannot list, read, modify, export, or delete another user's assessment.
- Address, query, score-run, and assessment identifiers cannot bypass ownership.
- Anonymous tokens cannot operate on claimed records.
- Admin endpoints remain inaccessible to ordinary authenticated users.

### Authentication and claiming

- Valid verification creates or resumes the correct account.
- Expired, invalid, replayed, and rate-limited code cases fail safely without email enumeration.
- Claiming requires both authenticated identity and the originating anonymous token.
- Repeated claims are idempotent and cross-user reassignment is impossible.

### Persistence

- Searches are logged at start and updated for success, failure, and abandonment.
- Property details and meaningful changes appear in the correct assessment/admin history.
- Draft and score saves survive reload and cross-device login.
- Network failures retain local data and later retries do not create duplicates.
- Local/cloud merge preserves the newest legitimate record and score history.

### Privacy and lifecycle

- Account and assessment deletion remove private snapshots and uploads as specified.
- Retention cleanup removes expired anonymous records and preserves required anonymized audit events.
- Sensitive uploads are not exposed in ordinary admin listings or logs.
- Responses and logs do not expose authentication codes, raw anonymous tokens, provider credentials, or unnecessary personal data.

### User experience

- Anonymous calculator use remains complete and unblocked.
- Save prompts behave correctly on desktop, mobile, embedded calculator, and installed PWA.
- Status messages accurately distinguish local, saving, cloud-saved, and failed states.
- Browser-only archives remain usable before sign-in and migrate only after explicit verified sign-in.

## Out of Scope

- Social login providers
- Password-based accounts
- Household/team sharing or multiple account owners per assessment
- Public score pages
- Using IP addresses as identity
- Retrospective ownership inference from email, address, or IP
- Replacing the existing admin authentication system in this phase


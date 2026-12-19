# LetsAimIt cloud analytics monitor

The monitor runs in Supabase, independently of the operator's Mac. It uses the
existing Postgres Cron, pg_net, Vault and approved Gmail SMTP configuration.
No AI inference or additional scheduler/reporting service is involved.

## Fixed flow and authority

Cron wakes `analytics-monitor` at 03:30 UTC (09:00 IST), with two recovery wakes
at 05:30 and 07:30 UTC. A private daily lease limits collection to three attempts
and skips repeated successful collection. The request body cannot select URLs,
Google properties, dates, recipients or report content.

The Edge Function authenticates a dedicated target-specific bearer. GA4 always
uses that target's dedicated Google service account with `analytics.readonly`.
GSC uses the same account with `webmasters.readonly` unless the separately
approved production-only owner connection is configured. It reads property
570594835 and Search Console `sc-domain:letsaimit.com`, with the exact basketball
canonical page filter. Customer Google sign-in and its basic identity scopes
remain unchanged.

The native retrievals are an exact-page GSC daily report, a bounded property-date
freshness probe, and a GA4 daily session-attribution report. The second GSC query
exists to distinguish finalized zero-activity page dates from provider lag; its
site traffic values are not retained. Deterministic validation, finite label
projection and aggregate comparisons follow. No per-item AI assessment exists.

## Privacy and freshness

Only aggregate dates, counts, CTR, impression-weighted position, finite approved
source/medium/campaign buckets and bounded provider quality flags are stored.
Unknown historical source/campaign strings become `other`. Raw search queries,
query strings, visitor identifiers, cookies, parent/child data and form values
are neither requested nor retained. Synthetic `seo-attribution-check` sessions
remain separate from non-QA sessions. Bucket user counts are not presented as
unique users across the whole period.

GSC calendar/freshness dates are Pacific. GA4 records the property's response
timezone and uses a conservative lag buffer, labelled provisional. Missing data
is not silently treated as zero. Reports state coverage and uncertainty rather
than asserting a causal CTR improvement. Fixed public HTML/robots/sitemap checks
execute no JavaScript and produce no GA4 events. Browser opt-in, GPC and private
route suppression are unchanged.

## Window and delivery

Observation dates are 19 December 2026 through 1 January 2027. The comparable
baseline is 4–17 December, excluding the release day. Weekly report dates are
26 December and 2 January; final reconciliation is bounded through 5 January.
Late weekly delivery retains the original report's date boundary. A final result
requires both provider windows and public health to pass, or truthfully reports
missing coverage at the deadline. Daily collection does not continue indefinitely.
Private observations and report history expire after 90 days through SQL cleanup.

The user selected weekly email to all current approved application admins.
Reports are durable and deduplicated per report/recipient; current membership is
checked again immediately before sending. Removed admins are skipped. This does
not include email-only enquiry recipients. Gmail uses the existing SMTP465/TLS
sender. UAT email dispatch remains disabled. Production delivery is enabled only
after its separately verified setup and the requested notice before mail.
SMTP acknowledgement uncertainty is retained as `unconfirmed`, never blindly
resent. A crash before SMTP authorization retries with a fresh lease, within the
three-attempt cap; an expired authorized send remains quarantined. No sent test
email or customer conversion is a deployment prerequisite.

Supabase has no direct API for posting these reports into the current ChatGPT
conversation. Private Edge storage alone does not constitute report delivery.
Production collection and weekly dispatch were enabled on 19 December after
a real scheduled run returned both providers OK and saved its private snapshot.
The duplicate desktop monitor was then deleted; checks no longer depend on the
Mac. The first weekly report is due 26 December. This activation did not send a
test email or establish future SMTP acceptance/inbox delivery.

## Target configuration and verification

Each target owns `ANALYTICS_MONITOR_CRON_SECRET`,
`GOOGLE_MONITOR_SERVICE_ACCOUNT_JSON`, and Vault entries
`letsaimit_analytics_monitor_url` / `letsaimit_analytics_monitor_secret`.
Credentials are not committed or printed. Use separate `letsaimit-monitor-uat`
and `letsaimit-monitor-prod` principals and keys; no project-wide IAM role,
mailbox access or domain-wide delegation is needed. Grant the exact GA4 property
Viewer and Search Console restricted reporting access through the provider's
normal permission boundary. Enabling APIs and receiving a successful token do
not prove data access: verify actual read-only report responses on each target.

### Optional production GSC owner connection

The user approved a private owner OAuth connection after Search Console rejected
the service-account address. This approval covers a separate Web OAuth client in
the existing `letsaimit-prod-20261119` project, a one-time localhost callback,
offline GSC read-only access and basic identity to verify the consenting owner.
On 19 December, Google consent, signed owner/client/scope verification, a fresh
offline refresh and actual fixed-property report reads succeeded. The production
Edge secret was saved with a matching native SHA256 readback. Live scheduled
activation is recorded separately in the parity ledger. The customer Google
client, callbacks and Supabase sign-in settings are unchanged.

Only production may configure `GOOGLE_MONITOR_GSC_OWNER_OAUTH_JSON`. This is a
private JSON secret with exactly `type`, `target_origin`, `client_id`,
`client_secret`, `refresh_token`, `owner_email`, `owner_sub` and `scopes`.
`type` is `authorized_user`, `target_origin` is `https://letsaimit.com`, and the
scope set is exactly `https://www.googleapis.com/auth/webmasters.readonly`,
`openid` and `https://www.googleapis.com/auth/userinfo.email`. Provisioning must
verify Google's signed identity, exact client audience, verified approved-owner
email/subject, granted scopes and an actual GSC read after a fresh token refresh.
Brand verification does not establish approval for a newly requested scope.
The consent project's publishing status must be checked: External Testing
refresh credentials for non-basic scopes expire after seven days. The default
OAuth Playground credential is unsuitable because it is revoked after 24 hours.

An absent setting preserves the service-account GSC path. A present empty,
malformed, wrong-target or unusable credential fails closed with the fixed
`google_auth_unavailable` retry outcome; it never silently falls back. Runtime
refresh uses only Google's fixed `https://oauth2.googleapis.com/token` endpoint.
The resulting token goes only to the existing two fixed GSC aggregate reads;
every GA4 report page keeps the service-account token. No daily userinfo call or
additional product processing stage is introduced.

The owner grant can cover all Search Console properties accessible to that
account, although this worker queries only LetsAimIt. Store it only in the
production Edge secret, separate from the service-account credential; do not
copy it to UAT, customer Auth, browser settings or database/Vault state. Keep all
credential values and private source paths out of Git and operational logs.
Plan revocation/removal after final reconciliation: the 5 January external-wake
hard stop does not itself revoke or delete an OAuth credential.

The migration creates private RLS-protected state, service-only RPCs and a
current-owner-only history RPC. Anonymous and ordinary authenticated users have
no table/worker access. Collection and delivery default disabled. Apply the new
monitor migration and its processing-recovery follow-up to targets with the
historically verified migration baseline; do not replay their old manually
applied migrations.

A successful Cron row proves that its SQL command completed; a disabled or
already-successful helper can skip HTTP enqueue entirely. Cloud verification
must correlate a real scheduled wake, queued pg_net request ID and matching
response, Edge terminal result, persisted provider snapshot and protected report
access. Record actual source, deployed function
version, configuration and remaining gaps in `docs/RELEASE-PARITY.md`.

Three daily wakes over 18 days are at most 54 Edge invocations; successful-day
skips avoid repeated Google fetches. This uses existing project capacity without
an upgrade. Actual availability remains subject to the configured Supabase plan
and provider health; do not infer an always-on guarantee from historical plan
information or a successful local test.

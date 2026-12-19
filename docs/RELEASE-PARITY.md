# LetsAimIt release parity

This ledger records evidence, not permission to deploy. It is project-local.
The default **merge and deploy** target is UAT. Production work requires the
explicit **merge and deploy to prod** instruction.

Latest verified application source: `5ee0b9e7edcc8dc3548c5276c27bf546f4f04487`
(Home, Blog and parent-registration typography; identical application tree to
UAT `f11e109e38249a8ed7c1e50c077b6c40417c72bf`). The 13 December entry below
records both live deployments and their Chrome verification. Documentation-only
descendants may carry that same tested application. Manual live-payment testing
remains reserved for the user. Earlier tables remain dated evidence.

The subsequent 13 December runtime audit found recurring billing failures on
both targets. Registration/admin SMTP receipts are healthy, but deployment
parity does not establish all automations are working. The audit entry below
records the failure and the separate, not-yet-deployed registration fix.

Latest verified UAT workflow source: `f22e83265d612da094234699a4834f7248b2ef67`
(project-local parity workflow and release checks; no additional product UI change).

## 13 November 2026 — Email automation configuration

[`deployment/automations.json`](../deployment/automations.json) lists the
sender settings, workers, schedules and attendance gates in one place. It also
maps account deletion, the UAT database health check, Razorpay event handling
and society/school enquiries. The parity command includes it as configuration
inventory. Each provider continues to own live credentials and job settings.

The 13 November UAT rollback restored the retained Gmail SMTP settings for
registration alerts, four-hour activity reports and billing. The notification
worker returned HTTP 200 with no jobs due, and its scheduler remained active.
Interactive attendance remains paused pending sender approval. The production
sender and backend are pending separate configuration.

## 13 November 2026 — Manual attendance email

The manual Send action uses the existing Gmail SMTP configuration when
interactive email is paused. Recipients receive a link to the dated attendance
sheet and sign in to save their marks. The email carries the roster count and
keeps child details on the dashboard. The daily schedule retains its existing
interactive delivery gate.

The forward migration `20261112213049_coaching_manual_gmail_delivery.sql`
and the coaching worker use the same source for both targets. Activation is
controlled per target by `private.coaching_settings.manual_email_enabled`.
Production remains pending configuration. All 404 tests, the site build, 59
assets and the coaching worker Deno checks passed before release.

UAT application `77c96b024972556ade194b35af11bbd6be1fa459` is ready on Vercel
`dpl_5G2RSTeqFTj1LmmevWxZa2S2G3is` and assigned to `uat.letsaimit.com`.
The UAT migration applied with both flags initially off. The deployed coaching
worker returned HTTP 200 with its empty queue. Manual send was then enabled.
The signed-in dashboard showed the enabled Send button and the attendance link
format. The status reported `emailEnabled: true`, `deliveryMode: link` and
`scheduledEnabled: false`.

## Public identity contract

| Setting | Required value in both environments |
| --- | --- |
| Public product / Google OAuth app name | `LetsAimIt` |
| Public app homepage | `https://letsaimit.com` |
| Public privacy policy | `https://letsaimit.com/privacy/` |
| Public terms | `https://letsaimit.com/terms/` |
| Google provider configuration | Shared branding/template; reuse a client only where Google permits it, otherwise separate internal projects/clients with the same public name and target-specific callbacks |

UAT and production remain separate technical targets. Their resource names,
database references and build settings may identify the target; the public
product and OAuth display name do not gain an environment suffix. Google's
[environment separation policy](https://developers.google.com/identity/verification/authentication-policy-compliance#use-separate-projects-for-testing-and-production)
requires separate test/production projects and production-only endpoints in
production clients. A common public identity does not imply one shared client
ID. Production setup may be prepared alongside UAT within the authorized scope;
this does not itself activate a website production release.

## Target state recorded on 9 November 2026

| Item | UAT | Website production |
| --- | --- | --- |
| Git target | `uat` | `main` |
| Website | `https://uat.letsaimit.com` | `https://letsaimit.com` |
| Recorded source | UAT head `5947201c3870505bc433f05c1d607f5047b87d65`, a documentation-only descendant of application release `4e62f70fcb5c10ad80aa7ce62cccccaf3c24dc66` | Unchanged baseline `372be17da151f45d42c54b42b36d2d50ef51758a` |
| Source relationship | Branding/profile application changes were released to UAT | Carrying that UAT feature set remains pending explicit production promotion |
| Backend target | Supabase project `nlgfcmywgwibvmbsgkox` | A separate Supabase target is the planned production configuration, not a live or verified backend; production readiness is unknown |
| Google sign-in | Existing Supabase Google provider and live UAT login flow | Separate internal Google project/client with common LetsAimIt branding is the planned policy-compliant configuration; provider, callback and redirect setup still need verification |
| Registration/admin features | Native parent forms and durable receipts, private dashboard, saved follow-up edits, CSV, controlled Gmail invitations and realtime refresh | Live parity for these features is not established by the recorded production source |
| Database migrations | All four ordered migrations were applied to live UAT on 9 November 2026 | Applied versions, RLS, grants, Realtime and owner bootstrap have not been confirmed |
| Admin memberships | Four initial approved memberships were verified; current admins may invite additional validated Gmail accounts | Production owner/membership setup has not been verified; do not copy UAT memberships as an implicit grant |
| Vercel environment inventory | All five configured website entries were scoped to Preview / branch `uat` on 9 November 2026 | No production Supabase configuration was present; separate production target setup remains pending |
| Public branding update | Saved Google app name `LetsAimIt`, existing favicon-180 logo and production homepage/privacy/terms URLs | Common branding/template is established; production provider setup and live verification remain pending |
| Brand review / custom auth domain | Search Console ownership is verified after the approved TXT addition; brand-verification retry waits until after 10 November 2026, 20:05 IST | Brand approval and custom auth-domain setup are not established; no automatic approval or free domain setup is promised |
| Test data | Labelled UAT test submissions may exist and are included in saved-request counts | Do not copy UAT rows; do not create production test submissions without a deliberate authorized test plan |
| Website engagement metrics | Not tracked; the UI must not invent durations | No tracking or duration claim established |

Application release `4e62f70fcb5c10ad80aa7ce62cccccaf3c24dc66` and its
documentation-only UAT descendant `5947201c3870505bc433f05c1d607f5047b87d65`
are recorded separately from production's unchanged baseline. The latest
verified UAT deployment is listed below. The four migrations verified on UAT are:

1. `20261109080830_registration_register.sql`
2. `20261109083344_registration_function_privileges.sql`
3. `20261109121642_lock_admin_membership_to_operator.sql`
4. `20261109123953_restore_controlled_admin_invitations.sql`

The initial Google **Verify branding** attempt found only the homepage ownership issue:
`letsaimit.com` was not registered to the Google Search Console owner. The
displayed next step was to verify that ownership, then wait 24 hours before
retrying. The approved TXT record was then saved in GoDaddy, whose UI showed
**Success** and 19 records. The requested Google TXT value was confirmed on
authoritative `ns27`/`ns28` and public resolvers `8.8.8.8`/`1.1.1.1`.

Around **9 November 2026, 20:01 IST (14:31 UTC)**, Search Console showed
**Ownership verified** with method **Domain name provider** and instructed that
the DNS record be kept. The conservative branding retry time is **10 November
2026 after 20:05 IST (14:35 UTC)**, allowing Google's previously stated 24-hour
wait. Brand verification has not yet been retried or passed; no Google app-brand
publication was completed. Google audience **In production** remains a separate
publishing setting, not evidence of verified branding.

## Build configuration guard

[`deployment/release-targets.json`](../deployment/release-targets.json) records
the UAT project reference and deliberately leaves production's reference `null`.
The Vercel build runs `scripts/check-release.mjs` to reject a wrong release
branch, site origin or backend URL, missing configuration and private-key formats.
With the current manifest, production release configuration is blocked.

Modern public publishable keys are checked for presence/type only offline;
that is not proof they belong to the configured backend. The guard does not
apply or verify database migrations, grants, Auth configuration or live journeys.
A passing non-release Preview build also does not establish release readiness.

## Promotion contract and outstanding readiness

For a production release, carry the complete tested UAT source and ordered
backend changes. Record its tested source SHA before building production.
Use production environment values with that source; a Preview deployment can
contain UAT values in its browser bundle and is not automatically promotable.

Production readiness still needs evidence for:

- A separate production Supabase project/target and its public browser
  configuration, without copying UAT database rows or production secrets.
- The ordered migrations in `supabase/migrations/`, with each target's applied
  versions verified. A Vercel/Git deployment does not apply these migrations.
- Current RLS and grants, registration receipt/idempotency behavior, Realtime,
  approved production admin membership and protected owner bootstrap.
- The common public branding with policy-compliant internal Google clients,
  production Supabase provider configuration, registered callback, Auth Site
  URL and allowed application redirect. Verify actual Google brand-review
  status; credential presence is not a successful Google round trip. Production
  promotion needs no independent brand redesign.
- Appropriate production Vercel environment values and a build from the tested
  UAT source; production must not silently write to the UAT registration store.
- Actual HTTPS and live user-flow verification after explicit production
  authorization, with data-saving checks scoped to that authorization.

The separate `letsaimit-uat-health` service deliberately uses Vercel's
“Production” execution environment to check the **UAT** database. It is not
evidence of a production registration backend and must not be retargeted as a
side effect of a website release.

## UAT release evidence — 9 November 2026

| Evidence | Current record |
| --- | --- |
| Selected target / triggering instruction | Branding and project-workflow work; no production release authorized by this ledger |
| Tested application source | `4e62f70fcb5c10ad80aa7ce62cccccaf3c24dc66` |
| Automated checks for that source | 123 tests passed, including seven release-guard tests; optimized build and 59-asset verification passed locally; Vercel UAT build passed its configuration guard |
| Target database and applied migration versions | UAT `nlgfcmywgwibvmbsgkox`: all four ordered migrations applied 9 November 2026; production target/migrations pending |
| Deployed source SHA and deployment URL/ID | Documentation-only UAT head `5947201c3870505bc433f05c1d607f5047b87d65`, containing application source `4e62f70fcb5c10ad80aa7ce62cccccaf3c24dc66`; deployment `dpl_BXkARvtkNzdUUNMuqDAj9gRxCdFd` READY and aliased to `https://uat.letsaimit.com` |
| Google public-name / homepage / policy verification | LetsAimIt name, favicon-180 logo and production homepage/privacy/terms saved; Search Console ownership verified; Google branding retry remains pending until after 10 November 2026, 20:05 IST |
| Approved DNS change | Google ownership TXT saved and verified; A `216.198.79.1`, `www`/`uat` CNAMEs and MX records remained unchanged |
| Live verification for this change | Reloaded the authenticated UAT dashboard: Google name/email/photo displayed, four saved test requests and Live status present. HTTPS sign-in HTML has production privacy/terms links. Registration saving, saved edits, anonymous-read denial and four-row CSV were verified on the preceding UAT release; they were not re-exercised by this presentation-only change |
| Website production | `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; homepage response SHA-256 remains `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87` |
| Production promotion source SHA | Pending explicit **merge and deploy to prod** and production readiness |

Repository skill and guidance changes alone do not establish a runtime fix,
an applied migration, a deployed release or the user's live journey.

## UAT/production workflow source — 10 November 2026

| Evidence | Record |
| --- | --- |
| Shared source | `f22e83265d612da094234699a4834f7248b2ef67`; project-local `uat-prod-parity-workflow`, linked from AGENTS and the release skill |
| Deterministic inventory | `npm run parity:plan` inventories six ordered migrations, three function entrypoints and their relative imports, function gateway settings, Deno config/lock metadata and required secret names; it does not read secret values or change cloud state |
| Shared backend digest | `a292eff274c8b7e4ca4a8640aab7bc288c9a7a94fca209c1002839a0a6ef3665` for both target source plans |
| Deployment pipeline | Vercel runs `release:build`: configuration guard → both-target source plan → tests → optimized/prerendered build |
| Automated verification | 256 tests and the build passed locally, including 13 focused parity/release tests; the skill validator passed. Independent forward review covered default UAT release, an explicit production request with missing backend configuration, and shared branding under provider-specific OAuth requirements |
| UAT deployment | Vercel `dpl_ARk1kS66R587HTuhUerjnP6WaTfv`, READY, source `f22e83265d612da094234699a4834f7248b2ef67`, aliases include `https://uat.letsaimit.com`; unauthenticated HTTPS homepage returned 200 |
| Source plan versus runtime | Plan scope is `source-plan-only`; UAT source inventory is available. Applied-backend and live-journey fields remain `not_verified` in this offline plan and require separate dated evidence below |
| Production preparation | Same migration/function artifact set staged; production backend reference remains unset (`BACKEND_NOT_CONFIGURED`). Production infrastructure parity is pending, not claimed from matching source hashes |
| Website production | No production release or configuration change. Remote `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; HTTPS homepage returned 200 with unchanged SHA-256 `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87` |

The workflow release does not by itself enable billing, complete Google brand
review or prove a parent payment. Those provider/runtime results remain separate.

## UAT release evidence — 10 November 2026, compact CRM

| Evidence | Record |
| --- | --- |
| Authorized target | User explicitly requested the compact Stripe-reference CRM UI, merge and deploy to UAT |
| Application source / merge | `d0b738a1c404e77204d49b2d0709b4cdc54defb4`, fast-forwarded from `codex/compact-admin-crm` to `uat` |
| Interface change | Compact neutral shell, summary metric strip and tables; 11 separate single-line Register columns; five-column Team table; smaller right-side request drawer with full contact, consent and audit details |
| Architecture / data parity | Presentation-only change across six JSX/CSS files. Auth, Supabase transport, store, DTOs, CSV serializer, dependencies, environment values and database migrations are unchanged. This source can carry the same UI to production when that target is explicitly authorized and configured |
| Automated verification | All 123 existing tests passed, including PostgreSQL/RLS, membership, release-guard, follow-up revision and CSV tests; optimized/prerendered build passed; 59 assets verified; diff checks and independent UI source review passed |
| Application deployment | `dpl_5kFEvhrKfpyr9qa2UXd4gGwinHta`, READY, Git source `d0b738a1c404e77204d49b2d0709b4cdc54defb4`, alias `https://uat.letsaimit.com` |
| Live dashboard | Existing approved Google session displayed name/email/photo. Six saved requests, four trials, one confirmed enrolment request, three new follow-ups, status totals 3/1/2/0 and four team accounts matched the register. Site activity remains Not tracked |
| Live register / drawer | Separate columns and single-line rows observed; search reduced six rows to the expected one; full parent/contact fields, follow-up controls and expandable consent/revision details were accessible. A draft remained present during inspection. Saving a temporary note on a labelled UAT test request advanced its revision, and restoring the original empty note saved successfully without a document reload. No parent-submitted values or memberships were changed |
| Live CSV | Filtered export completed; downloaded CSV parsed as 25 columns and one expected saved test row, with the restored empty note and no temporary draft text |
| Live refresh scope | Live connection badge observed; existing realtime invalidation, visible-tab five-second polling, hidden-tab pause and revision-safe merge code remain unchanged. This release did not run a separate two-browser broadcast test or submit a new parent form |
| Responsive verification scope | Mobile overflow, labelled scroll regions, 16px mobile inputs, focus behavior and short-height drawer scrolling reviewed in source. Live visual inspection was desktop; no device-sized browser run is claimed |
| Screenshot evidence | Private local artifacts under `.codex/artifacts/letsaimit/compact-crm` in the operator home; screenshots and registration CSV are not committed to Git |
| Website production | No production deployment or configuration change. Remote `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; fetched homepage SHA-256 remains `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87` |

This CRM release did not change Google branding/provider settings, complete the
outstanding production backend setup, grant access or apply a database migration.
New Google round-trip/denied-access and parent-form receipt tests were not
repeated for this presentation-only release; their earlier evidence remains dated.

## UAT release evidence — 10 November 2026, parent requests and notifications

The frontend, database changes, notification worker and scheduler are activated
on UAT. This does not activate production or the deferred payment stage.

| Evidence | Record |
| --- | --- |
| Source / selected target | Feature source `1ec7e35`, followed by direct-dashboard fix `6f2b9be4f71776af6398f115a70a3678766ad459`; merged to `uat` only |
| Parent contract | Google sign-in before final save; server-bound user-ID ownership; private `/parent/` projection; no email-based claim of existing rows; bound answers and drafts clear on sign-out/account change |
| Admin contract | Separate audited Accept/Decline action, explicit confirmation, revision conflicts; email GET links navigate only; same Google account may use parent and authorized admin capabilities |
| Notifications | Durable per-recipient jobs, current-membership check, protected POST worker, bounded retries and leases; activity-only four-hour digests with separately labelled late activity |
| Payment / coach scope | No Razorpay requests, charges, subscription workflow or coach workspace activated |
| Backend | Migration `20261109204510_parent_review_notifications.sql` applied as one transaction; `admin-notifications` Edge Function deployed; all seven settings and two matching Vault entries configured; dispatch enabled after protected-worker checks; no historical alert backfill |
| Local automated verification | 184 tests passed after the live-found direct-dashboard fix, including an actual authorized-component render without email intent; optimized/prerendered 13-route build and 59-asset verification passed; Deno 2.9.6 checks passed for original modules and generated single-file editor bundle; diff checks and independent source review passed |
| Database test limit | PGlite verifies the complete ordered migration chain, grants/RLS, owner isolation, review/idempotency/conflicts, queue leases and digest carry-forward. The late-visibility regression models activity becoming visible after a frozen window; it is not a hosted multi-session test |
| Application deployment | `dpl_EFGjqPYki51dMbkCE2y92abXqegg`, READY, Git source `6f2b9be4f71776af6398f115a70a3678766ad459`; aliases include `https://uat.letsaimit.com`. Documentation-only descendants may redeploy the same application source |
| Protected worker | Dashboard gateway JWT check saved OFF because the function checks its narrow backend bearer. Live GET 405, unsigned POST 401, correctly authenticated POST 200; public submission, parent-read and worker-claim RPCs reject anonymous calls with 401/42501 |
| Live database authorization | Anonymous and authenticated direct INSERT grants are false; private queue/settings/activity tables have RLS with no app-role table access; worker RPCs deny anon/authenticated and permit service role; parent-list and review operations retain their separate ownership/membership checks |
| Scheduler | Exactly one active `letsaimit-admin-notifications` job, every minute, with the expected wake command. Actual cron runs succeeded and worker HTTP calls returned 200. Four-hour closed-window summaries are configured; no closed-window summary delivery was forced or observed during this verification |
| Live parent / Google journey | Existing verified Google identity saved one clearly labelled synthetic trial and received a matching saved confirmation. Only its new owned request appeared in My requests; old unowned records were not claimed by contact email. Sign-out cleared the list and the bound name/email/phone/consent in the globally mounted form. A fresh Google account-choice round trip returned to `/parent/`, restoring the saved Accepted request and the same account's Dashboard link |
| Live email / review | The one synthetic request created four recipient jobs; all four were marked sent after Gmail SMTP acceptance on attempt 1. The sender account's inbox was opened and its received HTML email inspected. The email review link opened the test drawer; an owner-authenticated Accepted decision with revision 2 was observed, with Payment has not been requested. The parent view refreshed to Accepted without a document reload. Separate inbox placement for the other three recipients was not inspected; no payment or parent-outcome email was sent |
| Live direct dashboard / CSV | Fresh plain `/admin/` exposed a null-intent crash during verification. The guarded fix and component-render regression were released, and the plain dashboard then showed Live, seven saved requests and four team members. Filtering to the synthetic request and exporting produced one saved row and 28 columns, including accepted review, nonempty reviewed_at_utc and reviewed_by |
| Sender / secrets | Operator-confirmed Gmail sender and private App Password are stored in backend settings only. A 24-hour deployment token restricted to this UAT project and the required capabilities was created through the authorized account UI and stored privately outside Git; it is separate from the persistent runtime worker credential |
| Deployment administration limits | All five schema files are manually applied, but `supabase_migrations.schema_migrations` is absent. Official CLI history repair failed with DbConfigIpv6Error; schema files were not rerun and substitute version records were not invented. CLI security Advisors returned 403 because the narrow token lacks advisors_read; the targeted live grants/RLS checks above passed, but no provider-wide Advisor pass is claimed |
| Legacy integrations | Parent trial/enrol Apps Script modes retired in source; society/school paths preserved. Previously published Apps Script versions/native forms were not remotely audited or removed |
| Production | No production source, alias, backend or provider configuration changed. `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; fetched homepage SHA-256 remained `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87`. Separate production readiness remains pending as listed above |

One deliberately labelled UAT request remains as verification data; it represents
no real child. Screenshots of the received email, parent state and corrected
register are private local artifacts. Production promotion must carry this source,
the five ordered migrations and corresponding runtime settings to a separately
configured production backend after explicit production authorization.

## UAT release evidence — 10 November 2026, monthly billing

This release deploys the implementation and backend with billing **disabled**.
It does not establish a live Razorpay charge, payment receipt or reminder email.
The existing parent/admin registration and notification release stays active.

| Evidence | Record |
| --- | --- |
| Authorized target | UAT only, with live Razorpay credentials requested by the user for an explicitly disclosed ₹1 team checkout. Website production remains unchanged |
| Tested source | Frontend `240f793`, complete application `0ced92e5343008fb941d14cb82119c6aed26fed6`, fast-forwarded to `uat` |
| Product flow | Existing Google parent consent and admin review; new enrolment billing consent; approved new enrolments can create monthly Razorpay hosted invoices after activation. Trials remain free. No automatic debit mandate or coach workspace added |
| Amount / dates | Regular price ₹600, team amount ₹1; first invoice due approval + four days; following months billed on the 1st and due end-of-5th IST; ₹100 per overdue day is the accepted regular fee policy, with preview-only fees during team testing. Account prices are frozen to their accepted terms |
| Dashboard | Compact admin Billing tab and parent-owned invoice history; payment/invoice links, captured/refunded/outstanding totals, saved-row CSV, explicit all-time/filter scope, latest-1,000 limit disclosure, silent visible-tab refresh and audited stop-future-billing action |
| Automated checks | 250 tests passed, including 13 new billing SQL tests and financial boundary/provider/webhook/email/UI tests. Optimized/prerendered build, 59-asset verification, Deno 2.9.6 checks of both function entrypoints and diff checks passed |
| Applied UAT schema | `20261109225158_monthly_billing_invoices.sql` applied in one explicit transaction using the scoped deployment credential; schema cache reload sent. The six ordered source migrations are applied on UAT, with the previously recorded manual history limitation unchanged |
| Live source comparison | All 15 new/replaced billing/submit function bodies, security modes and search paths match the source. The preserved pre-existing validator differs only in whitespace; normalized source is identical |
| Live authorization | All six private billing tables have RLS enabled and no anon/authenticated table access. Worker RPC execution is denied to app roles. Actual anonymous calls to own/admin invoice lists and job claims returned 401/42501; public pricing terms returned 200 with enabled=false |
| Functions / secrets | `billing-worker` and `razorpay-webhook` deployed via API bundling. The billing worker was redeployed after final frozen email-policy fixes. Existing SMTP/bearer configuration is reused; a dedicated backend-only Razorpay webhook secret is saved. No live Razorpay Key ID/Secret was configured in the inspected project secret inventory |
| Scheduler | One active minute scheduler `letsaimit-billing-worker`, with a saved billing-worker Vault URL and the existing private worker bearer. Disabled billing prevents wake/queue/claim/dispatch; no invoice or account was backfilled |
| Live endpoint checks | Unsigned worker POST 401; unsigned/invalid webhook signature 401. A self-generated signed synthetic event returned 200, duplicate delivery returned 200, and SQL showed one matching event. This is a self-signed integration probe, not evidence that Razorpay delivered an event. Authorized worker returned 503/not_configured without live API keys |
| UAT deployment | `dpl_D1qZ1TJnLH5CukRJ9L3wTdmkKhDE`, READY, SHA `0ced92e5343008fb941d14cb82119c6aed26fed6`, alias `https://uat.letsaimit.com`. Billing page HTTP200; published JavaScript contains billing RPCs and excludes live-key/private-secret identifiers |
| Actual financial state | Billing enabled=false; zero billing accounts and zero invoices. No real payment, refund, live checkout, scheduled parent reminder or billing email has been performed or claimed |
| Provider UI / outstanding boundary | Correct signed-in LetsAimIt Razorpay live account inspected. Websites & API keys remained in its loading state after a fresh window and reload; no usable key controls appeared. A separate live webhook form was prepared with the endpoint, operator alert email and nine invoice/payment/refund events, but not created. The user was asked to enter existing/live credentials privately and complete the new webhook credential entry, as required by Chrome's computer-use policy |
| Live browser scope | Provider setup inspected in Chrome. UAT billing HTTP/source checks completed; an authenticated browser billing/payment journey remains pending the active credential handoff. Do not describe API/source checks as a completed parent checkout |
| Website production | Remote `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; production homepage SHA-256 remains `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87`. No production code, DNS, backend or billing activation changed |

The manual migration-history repair and provider Advisor permission limitations
recorded for the earlier release still apply. No broad credential was created to
remove those limitations. A future production promotion must carry this code and
its ordered migration, use its own configured backend, and verify the chosen
price, credentials and webhook without copying UAT records or silently upgrading
consented ₹1 accounts. See [README-BILLING.md](../README-BILLING.md).

## UAT activation evidence — 10 November 2026, live ₹1 team setup

This section supersedes the disabled/provider-pending state in the preceding
monthly-billing release record. It does not claim a completed payer checkout.

| Evidence | Record |
| --- | --- |
| Authorized target / key creation | User explicitly approved generating the live Razorpay API credential for the ₹1 team flow, completed the provider SMS verification and supplied the generated credential. The correct Ankit Chrome profile showed successful generation. Values were saved privately outside Git and provisioned only in UAT backend secrets |
| Credential verification | Actual authenticated `GET /v1/invoices?count=1` returned 200 and an empty collection; no invoice was created by this probe |
| Provider webhook | Own-merchant webhook `TyLwQ3O4AxrnAY` created and independently fetched via the official SDK-backed `/v1/webhooks` resource. Exact UAT function URL, active=true, secret_exists=true and all nine required invoice/payment/refund events were verified. This merchant endpoint uses an event-name/boolean map, as in Razorpay's official WooCommerce integration |
| Backend readiness | Authenticated billing-worker POST returned 200 with zero processed/sent jobs after key provisioning and again after activation. Existing SMTP and protected worker credentials were reused; the active minute scheduler, its expected wake command and three recent succeeded runs were verified |
| Signature and retry checks | Invalid HMAC returned 401. A new locally signed synthetic event returned 200 twice, with exactly one stored matching event and no financial rows. This proves deployed signature/intake/deduplication behavior; it is not an actual Razorpay-delivered payment event |
| Activation | One explicit UAT settings transaction enabled billing with team_testing=true, charge_amount_paise=100, regular_amount_paise=60000, daily fee policy and late_fees_enabled=false. Empty account/invoice preconditions were checked under the settings lock. Existing requests, reviews and consents were not changed or backfilled |
| Public/private boundary | Anonymous public pricing RPC returned 200 with enabled=true, ₹1 team amount and real fees disabled. Anonymous own/admin invoice-list RPCs returned 401/42501 |
| Financial state at activation | Accounts=0, invoices=0, jobs=0, ledger=0. No charge, refund or automatic-debit mandate was created. A new Google-owned enrolment with current explicit billing consent and admin acceptance is required to produce the first invoice |
| Live public form | A fresh in-app browser opened the deployed enrolment form and loaded Team payment ₹1/month, the regular ₹600 reference, approval/due-date terms, preview-only late fees, No automatic debit, an unchecked monthly billing-consent control and Continue with Google. No form was submitted or agreement accepted |
| Live journey limit | Native Chrome navigation to the authenticated Billing route stalled without rendered page content, and the connected-tab inventory timed out. A completed parent submission, admin approval, hosted invoice, billing email, captured payment and actual provider webhook delivery remain unverified for this activation |
| Production | No production site deployment, DNS, backend or billing activation was performed. The corresponding artifact/configuration requirements remain staged, with the separate production backend still pending |

The first real ₹1 checkout must be completed by its payer. Verify provider-captured
100 paise against the saved invoice/ledger and silent parent/admin updates before
recording end-to-end payment success. Never replace that check with a redirect,
synthetic webhook or privileged database edit.

## UAT release evidence — 10 November 2026, admin-quoted coaching fees

This forward release replaces the public fixed team-price offer for new
enrolments. Existing saved agreements and issued invoices remain unchanged.
The user explicitly reserved manual live-payment testing for themselves.

| Evidence | Record |
| --- | --- |
| Authorized target / source | UAT only. Implementation `a0d0d664ea34ab24cfd71118189852d5007126eb`; final first-fee timing/copy clarification `9f099ac7798d2adb1a045d9efbf3498e1d3a4f14`. Fast-forwarded from `codex/custom-coaching-fees` into `uat` |
| Approval | An admin enters a monthly fee, default suggestion ₹6,000; validated ₹1–₹1,00,000 with up to two decimals. The saved approval must acknowledge that exact quote. Free trials cannot carry a fee |
| Parent agreement | New quoted enrolments require `billingPricingMode=custom_quote`, explicit policy consent and the current server version. Old fixed-price or missing consent cannot be reinterpreted to authorize an arbitrary fee; old receipts and legacy account prices remain valid under their saved terms |
| Invoice schedule | Initial invoice due on approval. Later calendar coaching months are invoiced on the 1st and due by the end of the 5th IST. ₹100 per overdue day follows the new agreed policy; issued native invoices remain immutable, with separate late-fee invoices |
| Fee changes | Admin-only revision-checked edits take effect next calendar month. Dated history preserves earlier cycle prices during scheduler catch-up. The parent notice and invoice show the saved amount before payment; SMTP delivery does not gate invoice creation. Superseded notices are suppressed, while a reversion corrects an earlier delivered notice |
| Reminders | One grouped job per verified parent/date/current slot: 09:00, 12:00, 15:00, 18:00 IST across all children/months/late-fee invoices. Missed slots are not replayed. Pending invoices reconcile in bounded chunks; more than 20 invoices make progress before one complete-total email. Stopping future billing stops new cycles/fees, while existing payable debt still receives reminders |
| Month-end summary | At 18:00 IST on the last calendar day, one immutable next-month snapshot is queued per current admin/month. Upcoming children/fees/total and older unpaid totals remain separate. Membership is checked again before sending; the dashboard retains the latest editable forecast |
| UI / copy | Compact single-line parent child/month rows, itemized native invoice links, admin fee controls and next-month summary. Open fee/review drafts retain their original revision through silent refresh and require explicit review after a conflict. Parent forms disclose first-payment timing, monthly advance dates, late fees and no automatic debit without a public test-price stack |
| Automated verification | 293 tests passed, including 68 SQL tests and meaningful provider/queue/email/UI/release tests. Final optimized/prerendered build passed; 59 assets (19,695,831 bytes) verified. Both billing entrypoints passed Deno 2.9.6 checks; project-local skill validator and diff checks passed |
| Local browser verification | The actual components ran in an isolated, clearly labelled example-data harness with a fake RPC client: one child/month showed ₹3,000 + ₹200 = ₹3,200 with exact separate payment links; a next-month edit changed the forecast to ₹6,500 while the current ₹3,000 invoice stayed unchanged; ₹0 was blocked and ₹1 approval produced 100 paise in the mock callback. No real request, email, provider invoice or payment was created by this harness |
| Applied backend | Only new migration `20261110065359_custom_coaching_fees.sql` applied to UAT in one guarded transaction, followed by schema reload. All seven source migrations are now applied; the existing manual CLI-history limitation remains. Seventeen new/replaced live function bodies match source; all nine private billing tables have RLS and no anonymous/authenticated direct table grants |
| Function / endpoint checks | Updated `billing-worker` deployed with existing backend secrets and narrow bearer protection. Unsigned worker POST returned 401; authorized empty-queue POST returned 200 with all counters zero. Public terms returned 200 with custom-quote mode and default 600000 paise. Anonymous invoice reads, fee edits and approval RPCs returned 401/42501 |
| Application deployment | Vercel `dpl_CTtBp6Hu74ABPsTQe9FYG46q1UBk`, READY, source `9f099ac7798d2adb1a045d9efbf3498e1d3a4f14`, verified alias `https://uat.letsaimit.com`. Documentation-only descendants may redeploy the same application source |
| Live public form | Fresh deployed parent page opened enrolment and loaded Fee confirmed on approval / First payment due then, monthly 1–5 advance timing, ₹100/day after due, no automatic debit and an unchecked quoted-fee consent control. The fixed Team payment / Regular price stack and duplicate save instruction were absent. No consent, Google sign-in, parent submission or approval was performed during this live check |
| Financial state | Billing accounts=0, invoices=0, jobs=0, ledger=0 after migration and verification. No submitted parent data, review, account price or financial record was fabricated for live testing |
| Production parity preparation | Same seven migrations, three function inventories and configuration names staged in both deterministic source plans; shared backend digest `a55b8ab5220610aa475e5e5ff7bb539c0802d3e6fc89e890964196e0119f3c25`. Production reference remains unset/pending; matching source does not claim live infrastructure parity |
| Website production | No production deployment, DNS, backend, OAuth or billing configuration change. Remote `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; HTTPS homepage SHA-256 remains `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87` |

Actual Razorpay payment, billing-email inbox placement, future scheduled reminder
delivery and the next month-end email remain separate live evidence. Mocked
provider/SMTP tests, simulated schedule boundaries and local UI checks do not
establish those real deliveries. A new parent enrolment with current consent is
required for the user's manual payment test; existing free trials stay free.

## 10 November 2026 — missing-request and notification investigation

| Boundary | Evidence / change |
| --- | --- |
| Source | `62775bd9f8c0f2eb07a4ff0bbb00a08065430079`, built on the prior quoted-fee UAT release; no schema, runtime secret, worker or provider change |
| Live save boundary | Read-only UAT queries found seven old requests, zero custom-quote requests, zero billing accounts/invoices/jobs, and zero requests owned by the reported parent account. Chrome showed that parent's filled, restored enrolment with unchecked consent and an available **Send registration** action. The request was still unsent; no ownership or consent was fabricated |
| Live email boundary | Dispatch enabled, trigger enabled, recovery cron active each minute. The preceding hour had 60 successful cron runs and 120 HTTP 200 pg_net responses across the two workers. Four earlier new-request jobs and four digest jobs were SMTP accepted, no failures/pending jobs. Sender's Gmail inbox visibly contained the earlier trial alert (03:23 IST) and scheduled digest (05:30 IST). This proves those deliveries to that inbox, not a new enrolment or every recipient's inbox placement |
| Live browser baseline | Owner admin's long-open tab lacked Billing; a browser reload loaded the current build, Billing and live saved data. Parent dashboard's empty rows agreed with the read-only database result. No payment, approval, parent consent or new submission was performed by the agent |
| Product fixes | Resumed draft explicitly says **Not sent yet**; sign-in action describes the later send step. A durable receipt plus fresh same-account verification notifies list readers even after form closure, while stale success panels stay suppressed. Parent requests open by default and errors are visible. Admin **Approved** counts accepted enrolment reviews instead of the unrelated Confirmed follow-up status; existing follow-up values and CSV data remain intact. Save/focus events use existing coalesced authorized refresh |
| Local checks | 299 tests passed; build and 59-asset verification passed; independent source review found no substantive defect. New tests compose actual draft/Auth-return/validation/transport helpers with mocked Auth/RPC and render real components through SSR. They do not mount a browser OAuth callback or establish live request/payment completion |
| UAT application release | Merged to `uat` as `3a0af310af98e4140cdc8519d9b7d37e7c53bc8f`; Vercel `dpl_AGfYX534opwQv2731wnX4g5yMSVd` READY with `uat.letsaimit.com` alias. Public HTTPS admin document returned 200 and its deployed bundle contained the new unsent-form copy. Documentation-only descendants may redeploy the same runnable application source |
| Parity / release boundary | Same deterministic backend digest `a55b8ab5220610aa475e5e5ff7bb539c0802d3e6fc89e890964196e0119f3c25`; all seven migrations unchanged and staged for both targets. Production backend reference remains pending. Production `main` and HTTPS homepage hash match the prior baseline; no production mutations |

The parent's own consent and final send remain the live save boundary. New
admin alerts, quoted approval and the user's manual payment can be checked only
after that request is actually saved. Do not describe the empty-queue health
checks or mocked contract tests as completing that live journey.

## 10 November 2026 — authorized enrolment and same-account refresh

The user gave specific action-time confirmation to submit the prepared test
enrolment, using the submitting parent's contact email and the displayed privacy,
programme/cancellation and monthly-billing terms. The agent entered that contact
email, checked those controls and submitted through the actual Chrome form.

| Boundary | Evidence / change |
| --- | --- |
| Live request save | One custom-quote enrolment committed at 14:36:02 IST. Read-only checks confirmed it has a parent owner and the owner/contact match. Total saved requests increased from seven to eight. No direct database insert or fabricated ownership/consent was used |
| Live notifications | Four new per-admin outbox jobs were SMTP accepted on attempt one by 14:36:13 IST. An approved staff mailbox visibly contained the new enrolment alert; that inbox also contained the earlier trial and four-hour summary. Other recipients' placement is not inferred from SMTP acceptance |
| Live admin read | A currently approved admin's reloaded dashboard showed eight saved requests, three enrolment requests, the new request as its latest row, and zero approved enrolments. Follow-up status remains independent of approval |
| Parent UI mismatch | Before reload, the long-open parent page retained the signed-in identity but showed a same-account sign-in error for owned-request/billing reads. Its post-submit state did not establish a displayed receipt even though the server save succeeded. Do not describe this as an unsaved request or send it again to force a second alert |
| Source fix | `bcbe3cca78d5d00fcb3372f6999a68c8abc14ac4`: the provider previously invalidated every in-flight check on any SDK auth event. It now advances its epoch only at identity boundaries. Same-subject refresh/sign-in events still recheck Google and current database membership. Sign-out, missing session, explicit sign-in, account switches including A→B→A, and unmount invalidate earlier results. No local-session trust shortcut, auth timeout workaround, schema or secret change |
| Automated checks | 305 tests and the production build passed. New regressions exercise the production guarded-read helper and parent ownership reads with mocked same-user refresh events, stale account replies, sign-out, non-Google identities and revoked admin membership. Independent source review found no substantive defect. These tests do not substitute for a mounted browser callback lifecycle |
| Deployed parent verification | Vercel `dpl_Fs68WKxwbcDEV9LUjrm7hFC65e9J`, source `7dad1a1a6ff719964c1f82ea62e8b0f28fa79f3d`, READY with verified `uat.letsaimit.com` alias. After loading this release in the actual submitting parent's Chrome session, the dashboard displayed **Awaiting approval · 1 enrolment**, **1 saved request**, and the 14:36 enrolment with **Pending review**. The false same-account error was absent. No duplicate submission, approval, invoice or payment was made. Documentation-only descendants may redeploy the same runnable application source |
| Parity / production | The backend migration/function inventory is unchanged. This source fix is staged identically for later promotion. Website production, DNS, OAuth and production backend remain unchanged; actual payment testing stays with the user |

The new enrolment remains pending review until an authorized admin explicitly
approves a custom fee. A saved request and delivered admin email are not an
invoice or captured payment.

## 10 November 2026 — close and clear completed parent forms

| Boundary | Evidence / change |
| --- | --- |
| Source / target | `9afce3278596f6c06c35938253340ad8811cd335`; routine fix within the existing UAT-only release scope. No backend, OAuth, email worker, secret or payment change |
| Finding | Successful parent saves previously set an inline success state without closing the dialog or resetting React Hook Form. Both parent forms remained mounted, so retained trial answers could repopulate a completed enrolment |
| Completion | A validated receipt, freshly verified matching Google actor and current active form generation complete the form. Both parent forms, stored drafts, consent, validation/error state and submission references clear; the dialog closes and focus returns through its existing opener handling. A compact ten-second confirmation outside the dialog links to My requests and is hidden/removed on account change |
| Retry / stale response | Failed or unconfirmed saves keep answers and the safe retry submission ID. Google handoff remains an unsent draft. A delayed receipt can notify authorized readers but cannot clear/close a newly opened or edited form |
| Automated checks | 306 tests passed; optimized/prerendered build passed; all 59 published assets verified. Regression covers confirmed/duplicate receipts, closed/superseded form generations, missing/wrong Google actors and invalid receipt data |
| Real-component browser check | An isolated local Vite harness ran the actual ContactDialog, ParentRegistration and confirmation components in React StrictMode with example identity and mocked RPC responses. Successful enrolment and trial retry automatically closed; reopening both modes showed blank fields and unchecked consent. The retry reused its submission ID. A delayed earlier save left a newly edited enrolment open with its new answer intact. No external Google consent, real submission, email, invoice or payment was created by this harness |
| Parity | The deterministic backend inventory remains unchanged and staged for both targets. Production backend setup remains pending; this frontend source is ready to carry with the tested UAT feature set on explicit production promotion |
| Deployment | Vercel `dpl_5ENV6RbzZpAwLdzm3GyVzamwkw64`, source `9eca985f0c44996ccad2eadce019f8f9967fdff7`, READY with verified `uat.letsaimit.com` alias. The authenticated parent's reloaded page retained its saved request; a newly opened enrolment showed blank text fields, three unchecked consent controls and loaded current payment details. It was closed without submitting. The successful close/reset path above was exercised with mocked local RPC responses, not another live enrolment. Documentation-only descendants may redeploy the same runnable application source |
| Production verification | Remote `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a`; HTTPS homepage returned 200 with unchanged SHA-256 `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87`. No production mutation |

## 11 November 2026 — fresh-start account deletion

| Boundary | Evidence / change |
| --- | --- |
| Source / scope | `f1c4bbbec7d20c9d7e6827aa8094b2e574d37e41`. Implements the requested whole-account deletion in the existing React/Supabase flow. It does not delete Google accounts, create a second profile hierarchy, add another sign-in provider, or perform a real user deletion during verification |
| Identity and history | Existing permanent registration/billing/invoice/ledger IDs and Auth `ON DELETE SET NULL` ownership are retained. Private service-only tombstones/snapshots archive consent and details; live registrations are scrubbed and excluded from operational register access. New Google users are joined only by their new Auth UID, never matched to old records by email/phone. Non-owner admin membership is removed; owner transfer remains required |
| Access / completion | The Edge verifies the live Google actor and the exact UID shown in the confirmation. Private tombstones immediately deny deleting/deleted subjects at parent/admin database boundaries. Refresh sessions are revoked and the server SDK uses `deleteUser(id,false)`. A durable leased retry returns `deleting` truthfully until Auth absence is verified. Lost final acknowledgements recover even on the final attempt. Parent read RPCs remain read-only; write serialization is limited to registration inserts |
| Billing | Future coaching cycles/late fees/customer notifications stop. Native unpaid invoices receive verified cancellation jobs; a hosted link is not considered cancelled until provider confirmation. Ambiguous creations recover by stable receipt without another invoice POST. Paid/refund races retain old ledger history. Archived-only periodic reconciliation and unmatched webhook catch-up continue with new billing disabled; no refund call is added |
| UI | Parent dashboard → Account → Delete account opens an unchecked permanent/no-refund confirmation bound to the displayed identity. Pending/deleted notices are distinct. Local sign-out clears private views and drafts across roles; a late response cannot sign out a different account opened meanwhile |
| Automated checks | 346 tests passed, including the full migration chain, real read-only parent transactions, RLS/grants, same-email/new-UID isolation, stale JWT denial, HTTP-handler→local database→mock Auth deletion, retry/final-ack recovery, and provider capture/refund/cancellation tests. Optimized/prerendered build and all 59 assets passed. Three affected Edge entrypoints passed Deno 2.9.6 checking with the committed dependency lock |
| Local browser | Actual AdminAuthProvider, ParentRequests, client helper and deletion dialog ran in StrictMode with a fake client and example identity. Unchecked confirmation was disabled; owner refusal kept the account; pending/deleted responses signed out locally with accurate notices; a simulated account switch retained the new session. No external account, email, financial record or payment was changed by these checks |
| Applied UAT database | Only new migration `20261110190347_account_deletion.sql` applied in a guarded transaction and PostgREST schema reload. SHA-256 `3d76d921d98bc69ba09ebdd4522d2d20fb269162cf2f7b102283ad07f536e2f4`; all 19 new/replaced function bodies match source. Archive RLS, denied anonymous/application prepare and archive read grants, stable parent guard and active minute recovery cron were verified live. Existing manual migration-history limitation remains; no earlier migration replay or fabricated CLI history |
| UAT runtime checks | `delete-account`, updated `billing-worker`, and `razorpay-webhook` with its shared provider source deployed using existing runtime configuration. Browser preflight returned 204; anonymous self-delete and unauthorized worker returned 401; authenticated empty recovery returned 200 with processed/deleted/deferred all zero. Live deletion/archive rows remain zero; all 9 registrations, 3 invoices and the existing ledger row remained intact after migration |
| Advisor limit | The scoped token lacks `advisors_read`; the hosted security-advisor request returned 403. This is not recorded as an advisor pass. Source review, database regression tests and direct live RLS/grant/function checks above were completed without widening credentials |
| Production preparation | Same eight migrations/four function inventory staged for both targets; backend artifact digest `1d259c306521bbcd91a95d376e1a216c829798005cf3057953978f823b62fe73`. Production backend reference is still null. A fresh Vercel environment inventory contains only branch-scoped UAT Preview entries and no production Supabase configuration; live infrastructure parity is pending that target setup |
| Website production | Remote main and production homepage SHA-256 still match the prior baseline. No production deployment, backend, DNS, OAuth, key or existing user change |
| Website UAT deployment | Vercel `dpl_7j3n99LM21jphf1ppQSsX3Qomci8`, source `cb50dfa090e88a170c4f86ae2ffeee819f5fc245`, READY with verified `uat.letsaimit.com` alias. The actual submitting parent's reloaded Chrome dashboard loaded its saved request with zero visible alerts. Account → Delete account opened the displayed identity's confirmation with consent unchecked; Cancel closed it. No real deletion was submitted. The Google account-delete-and-return journey remains separate from local/mocked and deployed guard evidence. Documentation-only descendants may redeploy the same runnable application source |

## 11 November 2026 — production backend provisioning preparation

The user explicitly authorized production Supabase configuration with the tested
UAT migrations/functions, while withholding production website deployment.

| Boundary | Current evidence / remaining step |
| --- | --- |
| Source | Tested backend source `f1c4bbbec7d20c9d7e6827aa8094b2e574d37e41`; eight migrations and four functions. Current source-plan digest remains `1d259c306521bbcd91a95d376e1a216c829798005cf3057953978f823b62fe73` |
| Target discovery | Owner's Supabase project selector showed LetsAimIt UAT and two unrelated paused projects. No separate LetsAimIt production target was present. The production manifest reference remains null; do not substitute the UAT reference |
| Access prerequisite | The existing deployment token is scoped to UAT. Management API project/organization list requests returned 403; no production deployment credential or database password is available locally. This does not invalidate the existing UAT credential |
| Project creation | The owner's Chrome profile is open on the organization's New Project form. DOM and screenshot verify internal name `letsaimit-production`, Mumbai region, Data API enabled, automatic table exposure disabled and automatic RLS enabled. Password is blank. Creation requires the user's new database-password entry/submission; project creation has not been verified |
| Prepared checks | `supabase/checks/fresh_target_preflight.sql` rejects nonempty app/Auth databases and missing or identical target references. `supabase/checks/fresh_production.sql` checks disabled dispatch/billing, fresh application data, RLS/grants, RPC boundaries, Realtime, scheduler/Vault configuration and database function/policy fingerprints. These files are verification tools, not applied production migrations or live evidence |
| Local verification | Eleven local PostgreSQL-compatible guard cases passed against the full migration chain with synthetic cron/Vault metadata, including unsafe grants, enabled dispatch, wrong URLs and read-only enforcement. Thirteen existing parity/release-guard tests and the diff check passed. These checks do not verify hosted extensions, remote application or provider delivery |
| Remaining cloud work | Separate production project/ref and scoped deployment access; apply all eight migrations in order, bootstrap explicitly approved access, deploy all four functions, configure independent worker/provider secrets, target Vault URLs and Google production client/callback. Then verify the actual remote database, functions and configuration before marking synced |
| Financial staging | Keep production notification dispatch and billing disabled during preparation. Do not register/enable a second live Razorpay webhook yet: the current intake stores events with unknown invoice IDs, so separate HMAC secrets alone would not isolate the shared merchant's UAT events. Local-invoice ownership routing must be verified before production webhook activation |
| Data boundary | No UAT Auth users, registrations, invoices, jobs, ledger rows or secret values were copied. No actual submission, approval, mail, charge, refund or account deletion was performed |
| Website production | No merge to main, deployment, alias or DNS change. Remote main remains `372be17da151f45d42c54b42b36d2d50ef51758a`; HTTPS homepage returned 200, 39,957 bytes, SHA-256 `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87` |
| Status | **Prepared; production infrastructure not yet provisioned or verified.** The website remains gated behind an explicit production promotion |

## 11 November 2026 — parent and coaching tracker

| Boundary | Evidence / change |
| --- | --- |
| Product | Standalone parent Dashboard / Tracker / Account retains existing billing and requests. Tracker shows saved attendance and manual weekly feedback. The staff coaching workspace supports per-child and bulk Present / Absent / No session, revision-safe saves, manual feedback and admin-only coach assignments. A Google identity may hold all three capabilities; navigation never grants access |
| Private data | Five new private RLS tables and scoped RPCs expose only current approved enrolments. Parents use current Auth UID ownership; coaches require current assignments. Missing attendance is not Absent; No session is excluded from the rate. Account deletion revokes tickets/assignments and scrubs coaching content without changing financial history |
| Automatic updates | Visible workspaces reconcile every five seconds and on focus/save events. This is bounded polling, not a claimed WebSocket stream or sub-50ms delivery. Identity/access changes discard private snapshots; revision conflicts require explicit reload before saving |
| Local verification | 395 automated tests passed before the final account-deletion concurrency review. Real nine-migration PostgreSQL-compatible fixtures exercise RPCs, role overlap, ownership, deletion, atomic conflict handling and email HTTP receipts. Actual React browser checks used eight clearly labelled example children with a local database and no cloud/SMTP writes: bulk save, individual overrides, weekly feedback, filtered parent rows and automatic cross-tab updates passed. Desktop/mobile controls and browser console were checked. Build and 59-asset verification passed |
| Applied UAT foundation | Migration `20261110212805_coaching_tracker.sql`, SHA-256 `c7a519be35f73860e6a743c10a00d7e77a94437283be621eeac8b716df623e59`, applied as the sole new migration in a guarded transaction with PostgREST reload. Chrome SQL Editor read-only verification found all 24 function bodies matching source, all 12 public RPC privilege boundaries, seven stable read RPCs, five RLS-protected tables without direct client grants, the active minute scheduler and deletion trigger. Existing records remain 9 registrations / 3 invoices / 1 ledger row; all new coaching tables remain empty |
| UAT function | `coaching-worker` deployed with its pinned dependency lock and an independent signing secret. Unauthorized scheduler POST returned 401, GET 405, AMP preflight 204 and an unknown ticket 403. Authorized scheduler returned the expected 503 `dynamic_email_not_enabled`; this is a disabled-feature guard, not evidence of email delivery |
| Existing SMTP / Gmail boundary | Existing sender `ankitkumarsingh97593@gmail.com` and stored SMTP settings are unchanged, as requested. AMP templates validate for 8 and 100 children and the actual database → worker → mock SMTP → AMP POST path passes locally. Daily 21:00 IST emails are prepared for current approved admins, but both dispatch gates remain off pending actual Gmail sender approval. No attendance email has been sent and Gmail-native interaction is not recorded as live. Personal Gmail SMTP access and per-recipient developer allowlisting do not establish public sender approval |
| Credential verification limit | The scoped deployment token worked for the migration, function and secrets, then subsequent read-only CLI calls returned 401. No token permissions were expanded. The successful Chrome SQL Editor checks above independently verify the applied foundation; no raw credentials were read from browser state |
| Production boundary | Same migration/function/configuration source is staged for both targets. Production Supabase reference is still null; live backend parity remains pending provisioning. No production application, DNS, OAuth, SMTP or financial mutation is authorized by this UAT feature release |

Final review found that authenticated tracker writes needed to serialize with
the existing whole-account deletion boundary. Forward migration
`20261110220027_coaching_tracker_write_identity_lock.sql` (SHA-256
`a145c68731697c732526f2515e4256901d0e29897e942af3c9a98e773e9833ab`)
replaces only the three authenticated write RPCs with the existing volatile Auth
row-lock helper; stable read RPCs and permissions remain unchanged. A real
database BEFORE-trigger regression rejects all three preceding implementations
and accepts the forward fix. The final full suite passed **396 tests**; build
and all 59 assets passed. Fresh-target checks also reject the old write bodies.

The forward migration committed through the UAT SQL Editor with before/after
function guards and a schema reload. A new read-only check found all 24 final
function bodies, 12 RPC privilege boundaries and seven stable reads matching,
with the same private-table protections, scheduler, deletion trigger and
9 / 3 / 1 preserved record counts. Coaching rows remain empty and email dispatch
disabled. The deterministic source plan now contains **10 migrations / five
functions**, digest
`780c178b501128f96d0773ec83cefc4d88f389787aca11873e04c5c401546ad3`.
The applied forward SQL used source hash
`5dfa36d455e7fc5775373cbbeb4f341354403e583fd0e7763c5b67671caceeac`;
the committed file only normalizes its extra trailing blank line, with identical
verified function bodies.
This stages the production inventory; it does not establish live production
parity. No real child attendance, manual feedback, approval, invoice, payment
or account deletion was fabricated for verification.

Application source `625c27c744d841e738f1be9a0979ebfff174aa50` merged to `uat`.
Vercel `dpl_EFbpDMcyGMViTK3bkr8aY8Xac79b` is READY with the verified
`uat.letsaimit.com` alias. Both parent/coaching HTTPS documents returned 200,
the new titles and noindex. The actual owner's signed-in Chrome loaded nine
saved requests and two approved enrolments, then the coaching roster, blank
weekly-feedback editor and coach-access controls. The same identity's parent
Tracker correctly returned no owned children, zero recorded marks and no
feedback, without errors. No live write was performed. At 390px the navigation,
filters and first three attendance columns fit; the empty-state message was
centered outside the visible scroller, so the following CSS-only correction
left-aligns it on narrow screens. The corrected build passes. Documentation and
this narrow layout correction may produce subsequent UAT deployment descendants.

The mobile correction is live as source
`04b97721688150fb1fd75a4971a6de7e3b714518`, Vercel
`dpl_DxUGxAskCBaukD6VoTdf246kcXDM`, READY with the UAT alias. Reloading the
actual signed-in parent at 390 × 844 verified the empty-state copy is fully
visible, the first three attendance columns fit, and the workspace action menu
exposes authorized destinations. Viewport overrides were reset. Neither live
workspace logged browser warnings/errors; no coaching record was saved. Later
documentation-only descendants carry the same verified runnable source.

Remote `main` remains `372be17da151f45d42c54b42b36d2d50ef51758a` and the production
HTTPS homepage is still 200 / 39,957 bytes with SHA-256
`6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87`.

## 11 November 2026 — manual attendance dispatch and domain sender

| Boundary | Evidence |
| --- | --- |
| Admin flow | Admin navigation opens **Attendance**. The page shows **Send attendance email** and the 9 PM IST daily schedule. The action queues the current IST day's sheet for current approved admins; it does not accept client-supplied roster, addresses or dates. Queued, transport-accepted and terminal failures are distinct. The approval pause is visible and the button disabled while dispatch is off |
| Source | Forward migration `20261111045000_coaching_attendance_send_now.sql`, SHA-256 `8ea6b50b1348b5ef0ad312779c11273ae6ba375abd63f68146935990b7015ea6`. Same recipient/date key deduplicates repeat clicks and scheduled sends. Private tables, actor checks, existing minute cron and both activation gates are retained. Source plan: 11 migrations / five functions, digest `533b5210a502f5ca259fa78a1eaa9a47e5af08a31a991676f960f5d49b4664be` |
| Verification | 402 tests passed, including manual enqueue → existing worker → simulated SMTP → real local attendance RPC, no duplicate at 9 PM, access denial and delivery aggregates. Build, frozen coaching function type check and 59 assets passed. In the local browser with example data, the first click showed one queued and zero sent; a second click added no job |
| Provider | Google requires a website at the sender's owned domain, authenticated mail, a compliant example message and a per-sender review. The existing personal Gmail does not meet the domain requirement and cannot send AMP to itself. A dedicated domain SMTP configuration is staged; the same Gmail remains for registration and billing. No sender registration was submitted and no mail was sent to Google or admins |
| Live backend | Applied only the guarded forward migration through the `letsaimit-uat` SQL Editor. Live read-only verification matched all five function bodies and grant boundaries, one active minute cron, four approved admins, preserved 9 registrations / 3 invoices / 1 ledger, zero coaching rows and disabled email. The Dashboard editor deployed the two changed files for the existing UAT `coaching-worker`. Live unsigned POST returned 401, authenticated dispatch returned 503 `dynamic_email_not_enabled`, and old personal-sender AMP preflight returned 403. No dispatch or SMTP secrets were activated |
| Sender handoff | Delegated GoDaddy Email & Office lists `contact@letsaimit.com` under Microsoft 365. Its Sign In action opens a separate mailbox login, which was prepared with that address. Domain SMTP relay or scoped provider sending access has not been verified. The existing personal Gmail app password is not the domain mailbox credential. No DNS or existing mail settings changed |
| UAT website | `b8ba4fd265caceec4c71e264154108943475786b` / Vercel `dpl_Ffb7QSdweJ1h2xpjyJGhA9p7G7Ke` READY with `uat.letsaimit.com`. The new HTTPS route and deployed send control bundle verified. The signed-in owner in Chrome opened **Attendance** from Admin and saw the daily 9 PM IST schedule and disabled **Send attendance email** with the sender-setup pause. No live send or mark was attempted. Later documentation-only descendants retain the same runnable source |
| Production boundary | Remote `main` is still `372be17da151f45d42c54b42b36d2d50ef51758a` and the production HTTPS homepage retains SHA-256 `6f32fc0cc051d17e1817e189f7a442bfe17b5e93a41e1a0bfeba0efb4aa5dc87`. No production website or backend mutation |

## 12 November 2026 — Parent registration and dashboard

| Item | Evidence |
| --- | --- |
| Application source | `f01ee9d`, merged to `uat` as `bdd194d3f88ff65c8e74ad14c7bb04114189317e`. Registration has a direct entry and a Google return to review. My requests, Payments and Tracking use the existing parent ownership checks. |
| Local verification | 402 tests, the UAT-origin prerender build and 59 asset checks passed. Desktop and mobile Chromium verified the separate trial, mocked Google return and cancellation, field and consent validation, safe retry with the same submission ID, receipt and request highlight, invoice actions, attendance and feedback. |
| UAT deployment | Vercel `dpl_6KQjtJbqpNt74ARkMFNwfbt8kMEU` READY and assigned to `https://uat.letsaimit.com`. An existing signed-in parent session loaded its saved request and invoice, opened Tracking with Attendance and Weekly feedback, and navigated to the registration form and back. No live submission or payment was made during verification. |
| Backend and parity | No migration, Edge Function, secret, provider callback or configuration change. Parity plan digest `533b5210a502f5ca259fa78a1eaa9a47e5af08a31a991676f960f5d49b4664be` from the released source. UAT public billing terms returned HTTP 200. Production backend configuration remains pending in the target manifest. |
| Production | Pending explicit promotion. `main` remained at `372be17da151f45d42c54b42b36d2d50ef51758a`. |

## 13 November 2026 — Attendance workspaces and default coach

| Item | Evidence |
| --- | --- |
| UAT application | `603a09a4b1fc9b9bd68d0c39d389f5147e9ffc13` deployed to `uat.letsaimit.com` as Vercel `dpl_EGBeYq78Ygti4a5jK66wnsxNHag7` (READY). An existing Google session opened Attendance inside Admin, switched between the Registrations and Free trials tables, and switched through Coach and Parent. The signed-in admin saw two eligible children, while their Coach workspace showed no assigned children. The follow-up removes the dated email URL parameters when leaving Attendance. |
| UAT database | Applied forward migrations `20261112215334` and `20261112215500` in one guarded SQL Editor transaction. Configured the sole Dhiraj address already in the approved admin list as the default for new enrolments. A read-only live SQL query confirmed that setting, two eligible enrolments and nine saved requests. Both new RPCs are present in the public API schema and reject anonymous calls. Existing registrations were left in place. |
| UAT attendance mail | Deployed `coaching-worker` with one-click Present, Absent and No session choices and a dated admin Attendance link for regular Gmail delivery. The new source is saved in the Edge Function editor and unsigned requests still return 401. The live admin button remains enabled for regular Gmail. No new mail or real attendance mark was triggered in verification. |
| Gmail-native gate | AMP4EMAIL validator passed at 8 and 100 rows, and a mobile Chromium test loaded the AMP runtime and posted a successful example Save to a mocked endpoint without navigation. Google has not approved an authenticated `@letsaimit.com` sender. The two Microsoft 365 DKIM selectors do not resolve. Gmail-native controls and the 9 PM interactive dispatch remain disabled. |
| Release checks | 410 tests, optimized/prerendered build, 59 verified assets, frozen Deno check and source parity plan passed. The two migrations and worker update use one source for both targets, artifact digest `2563294dd6b6fb06963dc74d32ecace5947ebe911c61dd6b13a55508ea9e734a`. Production remains pending a separate Supabase target and explicit promotion. |

## 18 November 2026 — late-fee retirement

| Item | Evidence |
| --- | --- |
| Billing scope | Monthly coaching prices, due dates, payments and overdue reminders continue. The database and worker block new late fees. Active balances, reminders, month-end arrears and enrolment terms now use monthly coaching only. Prior captures and refunds remain available for accounting. |
| Automated checks | 412 tests passed, including a database upgrade with issued, ambiguous, never-issued and paid late-fee records and a parent view reduced from ₹801 to ₹1. The prerendered build, 59 asset checks and frozen billing worker and webhook type checks passed. |
| UAT backend | The existing billing worker was updated in the Dashboard and its three changed source files matched the local hashes. An unsigned POST returned 401. Applied `20261118083629_remove_late_fees.sql` in a guarded SQL Editor transaction with schema reload. Migration SHA-256 `a31ffbd42ef086731f61e5dcd044bfa000349520b4365d3fc6df9af9649fb066`. The post-apply snapshot showed late-fee rate zero, ₹1 outstanding and all three monthly invoices retained, including two paid invoices. |
| Provider reconciliation | Eight retired rows had an attempted creation but no saved provider ID. They are excluded from outstanding balances while the existing worker checks their stable receipts. Early receipt checks found no matching invoice. Provider cancellation requires a verified match. |
| Production | Identical source plan for both targets contains 15 migrations and five functions, artifact digest `85b5325d30daaf8040202c9f820e5557a90d6c60d32f49e7a0465d185567f8cc`. Production backend configuration and promotion remain pending. |

## 18 November 2026 — Students workspace

| Boundary | Evidence |
| --- | --- |
| Students | Admin and Coach open a society roster of accepted, confirmed enrolments. Staff use the same attendance record in the list and student profile. Parent Tracker shows separate practice results by IST date with paged history. |
| Automated and browser checks | Fixture Chrome verified two societies of five, mobile controls at 390 px, three 10 m sprint results and two push-up sets, attendance conflict recovery and coach scoping. Database regression walked 500 same-day attempts through the saved-history pages and verified permission boundaries and account deletion. The existing worker delivered one mock notice to the saved guardian address after an attendance correction. |
| UAT database | Applied `20261118132944_students_workspace.sql` through a guarded transaction with RLS and grants checked. Migration SHA-256 `10a825e801b6e2e14108f3339f5cd71f702e6a00fd239deb66842d6c69001632`. Verified the existing Google account with the operator, then assigned the one unassigned confirmed student. Both confirmed students are now assigned to the verified default. |
| UAT worker | Published and verified the existing coaching worker with bundle SHA-256 `dc91d48ad500005cf60bfce7f063aeb493626ba8f06d2b902e43707780a54b84`. Unsigned POST returned 401. Parent notices use the existing Gmail sender and active minute scheduler. UAT activation left the practice and notice tables empty. Live marks, practice and email delivery are reserved for the operator's test. |
| Production | The shared source plan contains 16 migrations and five functions, digest `dac2d25b0d3d490d19d6f9791fad08f334d7b9e7f9b8637586c6afc056ed722c`. The production target still needs its own backend and promotion. |

## 18 November 2026 — Student profile and coaching tools

| Boundary | Evidence |
| --- | --- |
| Roster | Active accepted enrolments appear in Students, including New and Contacted follow-ups. The default filter shows both coaching societies in alphabetical order. Register retains application review. |
| Profile and practice | Student and guardian details, weekly feedback, coach assignment, training and admin payment history share the student profile. Training has separate Sprint, Push-ups and Body balance controls. Custom distances preserve previous results and each new lap. |
| Attendance | The dated staff link opens Students. Roster controls retain shared attendance. Individual and group parent requests use the same delivery queue and recipient scope as automatic notices. |
| UAT database | Applied `20261118135618_students_profile_and_active_roster.sql` in a guarded transaction. SHA-256 `ab898a9482132ce6be49580f92f9215f125600b003a8987485c63472c66f2b4b`. Actual roster counts are Bellezea 2 and Ellegenza 1. The preflight found one missing coach on the earlier excluded enrolment. The post-apply count of active accepted enrolments without a coach is zero. |
| Verification | Chrome sample data verified society filters, desktop and phone profiles, custom sprint and repetition saves, the payment summary, and mocked staff and parent requests. Source and database tests verified contact scope, admin billing, practice history, email deduplication and legacy dated links. |
| Parity | The shared source plan contains 17 migrations and five functions, digest `6afd390145cbd8534c343ebf68631addada3a2b49095598d8bfd05c36c0b42e4`. Production backend setup remains pending. |

## 18 November 2026 — Student payments and automatic attendance email

| Boundary | Evidence |
| --- | --- |
| Student payments | Admins can create one-time invoices, change the next monthly fee and adjust or waive eligible unpaid invoices. The activity list includes invoice creation, balance corrections, fee edits, captures and refunds. Issued invoices close through the billing worker before a replacement is prepared. One-time charges have their own entry in parent Payments. |
| Attendance | Saving Present or Absent automatically queues one email per student and session. The manual parent controls and RPC were removed. UAT has the automatic trigger, parent dispatch and both existing schedulers enabled. |
| UAT database and worker | Applied migration `20261118145719_student_payment_management.sql`, SHA-256 `d9ee00bd8d2d07639f7c453a68dd9b316723abc645209fcfb0689dde4c7fa110`. Verified role grants, audit-table RLS and the updated billing worker's three source hashes. Its unsigned endpoint returned 401. Three original monthly invoices, two paid records and ₹1 outstanding remained after the migration. No activity rows were created. |
| UAT website | Source `f6f6eb2333f920bcefdb34900abeb78d3f32aaf7` deployed as Vercel `dpl_8vCPXEnvFnbW3N4ZBMKSRLY6JLeY`, READY on `uat.letsaimit.com`. The signed-in Admin saw both societies, Create invoice, Change monthly fee, Adjust outstanding on an overdue invoice and automatic attendance-email copy. Live verification was read-only. |
| Local verification | All 439 tests passed. Mocked browser checks at 320, 390 and 1280 px exercised a ₹5,000 invoice, a lost-response retry with a single saved invoice, a ₹2,000 next-month fee and an unpaid adjustment with audit history. Provider and parent mail checks use synthetic records and mocks. |
| Shared source | Source plan digest `ba8defc9e55b0376f038337d73925353f392c8d29c706c6480e795848e308cdc` includes 18 migrations and five functions. Production backend setup and promotion are pending. |

## 19 November 2026 — Students layout and phone usability

| Boundary | Evidence |
| --- | --- |
| Daily roster | Students follows Dashboard in Admin navigation. Search leads the toolbar, date and society share a phone row, and the heading shows the roster and saved attendance counts. Mobile student rows place the full name above equal Present and Absent controls. |
| Profile | A shared profile width, typography and spacing align Overview, Training, feedback, Coach and Payments. Profile navigation stays on one scrollable strip. Training presets, timers, repetition controls, invoice actions and form fields use consistent touch targets. |
| Mobile shell | All five Admin destinations fit at 320 px. The mobile shell uses normal document flow so short rosters keep the topbar beside navigation without empty grid space. |
| Browser verification | Synthetic records in the actual Admin components passed at 1280, 768, 430, 390 and 320 px. Verified search, society filters, saved attendance across profile and roster, custom sprint, repetitions, balance, profile navigation and payment form cancellation. Console, framework overlays and page overflow checks passed. Local build, asset inventory and staff UI tests passed. |
| UAT website | Source `701af8ac37dfc30d36dbf02031295114110a08b5` is READY on `uat.letsaimit.com` as Vercel `dpl_3hNkDz2Wr5dmKgjxykRtzDNRNpRZ`. Read-only signed-in Chrome checks at 390 px verified both societies, shared heading and toolbar alignment, all five Admin destinations, 16 px form text, 44 px training and invoice controls and zero page overflow. Short rosters, keyboard tab navigation, coach scope, RTL, 200% CSS zoom and multi-digit request badges also passed in the fixture. Native iOS Safari remains unverified. Documentation-only descendants retain the runnable source. |
| Shared source | The backend source digest remains `ba8defc9e55b0376f038337d73925353f392c8d29c706c6480e795848e308cdc`, with the same 18 migrations and five functions. Production promotion and its backend setup remain pending. |

## 19 November 2026 — Coach Blogs

| Boundary | Evidence |
| --- | --- |
| Public page | Added `/blogs/` to the public navigation, footer, route map and prerendered metadata. The page uses the existing Plus Jakarta Sans, green/lime palette and original coaching photographs. The supplied visual reference informs its large rounded hero, featured preview and compact story panels. |
| Content | Five selected previews come from Dhiraj Mishra's exact LinkedIn profile. Two article titles and the 6 and 21 May 2026 publication dates were checked against the originals. Three posts retain their direct sources and omit inferred dates. Summaries link to the original writing on LinkedIn. |
| UAT website | Source `a6214cca8cbaa66ba98ef05bb06c6ed221ae55df` is READY as Vercel `dpl_C7i4WM1qxhrxmWSybRXA4ew2pML6` on `uat.letsaimit.com`. The public HTML contains the canonical Blogs metadata and all five original URLs. In-app browser checks verified two article results, source dates, the phone menu, the loaded hero photo, Plus Jakarta Sans and zero page overflow at 390 px. Documentation-only descendants retain the runnable source. |
| Verification | All 439 tests, local build and asset verification passed. The built HTML includes the Blogs canonical metadata and all five source links. Actual browser checks at 1440, 1320, 1280, 768, 390, 360 and 320 px passed image loading, filters, navigation, keyboard dismissal and page overflow checks. Desktop author contrast and the narrow-phone registration control were corrected. |
| Shared source | Backend source digest `ba8defc9e55b0376f038337d73925353f392c8d29c706c6480e795848e308cdc` contains the existing 18 migrations and five functions. Production promotion and backend configuration remain pending. |

## 19 November 2026 — SEO and AEO discovery

| Boundary | Evidence |
| --- | --- |
| Audit before implementation | Read both supplied SEO/AEO guides completely and recorded the rule-by-rule baseline and implementation diff in [SEO-AEO-AUDIT.md](SEO-AEO-AUDIT.md). Exact README names referenced by the user were absent; the supplied full guides were used |
| Shared public source | One ten-page inventory drives build-time XML sitemap, robots, both LLM files, ten Markdown alternatives, connected factual JSON-LD and initial metadata. Material content hashes and a reviewed baseline preserve true source modification dates across unchanged builds |
| UAT website | Source `649db9a1b73d793cff9dfaedcb095d3b563e835d` is READY as `dpl_8MNbdK5UX2N3Bj166XjkS6GuEsJq` on `uat.letsaimit.com`. All ten public pages have noindex. Its sitemap intentionally has zero indexable URLs. Production-profile artifacts contain all ten public URLs; target-independent hashes and dates match |
| Live verification | 72 GET-only requests, six at most in parallel: 498 applicable checks pass for public metadata/schema, canonical status, baseline hashes/dates, robots, content/MIME, IndexNow key and true 404s. All 19 aliases use one 308 hop. Vercel omits custom response headers on those generated redirects; 57 header observations are explicitly N/A for the redirect stubs. Canonical/content/error response checks remain strict and pass |
| Local verification | All 450 Node tests and 13 mocked Python provider tests pass; all 59 approved original assets remain unchanged. Chrome public navigation and 390 px phone checks pass. Lighthouse 13.6 mobile local homepage: performance 98, accessibility/best practices/SEO 100, LCP 2.4 s, TBT 0 ms and CLS 0. Search Console has no field CWV data |
| Provider boundary | The requested Chrome account can access the verified Search Console property; the existing homepage reports “URL is on Google”. The general Google path is sitemap submission; current pages are ineligible for the restricted Indexing API. Production dry run fails closed while its new files and `/blogs/` are absent and scoped Google API authorization is missing. No notifications or new credentials/grants were created |
| Production readiness | The same source and indexing configuration are staged. Backend digest remains `ba8defc9e55b0376f038337d73925353f392c8d29c706c6480e795848e308cdc`, with 18 migrations and five functions. The production target manifest still has no separate Supabase reference; explicit production promotion and its configuration/submission gates remain pending. No production website or backend changes were applied |

## 19–20 November 2026 — Authorized production rollout, in progress

The user explicitly approved both UAT and production, created the separate
database after the password handoff, and confirmed the protected owner identity.

| Boundary | Observed state |
| --- | --- |
| Production target | `ktsrkjfysdqxangssrbf`, `letsaimit-production`, Free/Nano in Mumbai (`ap-south-1`), Healthy. Separate from UAT `nlgfcmywgwibvmbsgkox` |
| Website configuration | Saved `VITE_SITE_ORIGIN`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` on Vercel Production only. The production public key returned HTTP 200 from its own Auth settings endpoint; no private key was exposed or copied |
| Fresh-target preflight | Selected the exact production dashboard endpoint, then verified an empty public/private application schema and zero Auth users. Vault 0.3.2 was installed; supported Net/Cron extensions were available |
| Applied schema | Applied all 18 exact ordered migration byte sequences in one transaction through the authenticated production SQL editor. Bundle SHA-256 `0680dd15c9eb0dc2837727ebc3887d3f2a360c28a56497b566c2be3390fc1550`, recorded schema-source commit `366f962f07bf641c6b23db7fc4f5d3e682b987fd`; success observed. No CLI migration history was fabricated |
| Live database verification | Read-only checks verify 25 application tables, all 25 with RLS; singleton settings only, zero registrations/Auth users before owner sign-in, retired late fees and all five delivery/collection gates disabled. All 115 function bodies, attributes and normalized definitions and all six policy fingerprints match the isolated source baseline. Installed extensions: `pg_cron` 1.6.4, `pg_net` 0.20.4 and `supabase_vault` 0.3.2 |
| Owner and coach | Applied the separately confirmed owner bootstrap and verified default-coach activation. Result: one protected owner membership, zero Auth users and zero registrations. No UAT memberships, Auth identities or business rows were copied |
| Authentication routing | Saved Site URL `https://letsaimit.com` and exactly one allowed application callback destination, `https://letsaimit.com/admin/`, matching the shared sign-in flow. The independent Google OAuth callback belongs to production Supabase `ktsrkjfysdqxangssrbf`. The production Google provider remains pending its client credentials and enabled-provider/round-trip verification |
| Google production app | Created the separate Google project `letsaimit-prod-20261119` and production app with public name **LetsAimIt**. The displayed provider-policy acknowledgement was handled with explicit user approval. Saved the shared production homepage/privacy/terms URLs and authorised domain. Published the External audience **In production** and saved exactly three non-sensitive declarations: `openid`, `userinfo.email` and `userinfo.profile`. Verification Centre reports that sensitive/restricted-scope review is not required. Production OAuth client creation and private credential provisioning remain a user handoff |
| Google branding | The Verify automatic check succeeded, **Publish branding** was completed, and the final provider UI states: “Your branding has been verified and is being shown to users.” The OAuth logo is still absent after the file-upload permission failure; the verified saved branding does not establish a successful logo upload. Gmail dynamic-email sender approval remains a separate pending requirement |
| Anonymous boundary | Five parent/admin/student read RPCs reject anonymous requests with HTTP 401 / PostgreSQL 42501. No private records were returned. Public Auth features match UAT except for the pending Google provider |
| Five Edge deployments | Deployed `admin-notifications`, `billing-worker`, `coaching-worker`, `delete-account` and `razorpay-webhook` through the production Dashboard. Saved Code views were read back: respectively 5, 6, 8, 2 and 2 retained runtime files. Completed independent ZIP readbacks for all five: all 23 source file entries match expected filenames, bytes, SHA-256 values and relative-import relationships; notification/coaching local dependency locks match. Three initially empty downloads were retried from loaded Code views; only the complete retry results establish downloaded-source evidence. Each function's explicit gateway `verify_jwt=false` setting was separately saved and read back; handler-owned bearer, signature and live-user checks remain in source |
| Edge dependency boundary | The provider did not retain the outer repository `deno.lock` or `supabase/config.toml` as runtime source files. Gateway settings were verified separately rather than inferred from an uploaded config file. Saved source equivalence does not establish complete dependency-lock equivalence; in particular, `delete-account` imports the pinned Supabase JS package but its deployed transitive dependency resolution has not been compared with the repository lock |
| Edge runtime settings | Saved production `ADMIN_DASHBOARD_ORIGIN=https://letsaimit.com` and `COACHING_DYNAMIC_EMAIL_READY=false`; the Dashboard's stored value digests match the intended settings. These public setting values do not provision the private worker bearer, Google client secret or delivery/provider credentials |
| Edge probe evidence | Independent unsigned GET probes to all five deployed functions returned HTTP 405. This verifies deployment/method handling, not a matching private bearer, successful authorized drain, webhook signature intake, live-user deletion or SMTP delivery. Additional authenticated runtime evidence remains separate from saved source/gateway readback |
| Schedules and private runtime | Four active minute schedules have the expected names and commands. Last verified queues were empty and all five database delivery/collection gates were disabled. Applied the two public production Vault URLs in an explicit transaction, then verified `notification_target_matches=true`, `billing_target_matches=true` and `worker_bearer_configured=false`. Routing SQL: 1,805 bytes, SHA-256 `c1964ac5db4ea905a2717ae88670b2a65a3ba5c6cba30b6e5a58746430cf6e06`. No private credential, dispatch activation or wake RPC was included. `NOTIFICATION_CRON_SECRET` and its identical private Vault bearer remain a user credential handoff; cross-layer equality with the Edge environment is unverified |
| Runtime readiness snapshot | Read-only runtime/Vault acceptance returned 13 true database checks and a false private-bearer check. All five work-presence flags were false. External environment/bearer equality, provider and live-runtime checks remain unknown; the database-only aggregate is not a completed runtime readiness result while the bearer is absent |
| Deferred delivery and finance | Production SMTP sender/credential, Razorpay live credentials/webhook and interactive attendance sender approval remain pending. Notification dispatch, billing, scheduled/manual coaching email and parent attendance email stay disabled; the Edge dynamic-email readiness gate is false. The existing direct account-deletion flow still needs its core origin/bearer runtime, and reliable recovery needs the notification Vault route/bearer |
| Source promotion | Production's three legacy policy aliases were merged into the complete UAT release at `21f1c6192657f34fc39587f8b1efa7742d5e00f9`; native redirect matching was corrected and tested at `a7ff9f0481dff9341fa1e768b6937597b2cbc170`. That source is READY on UAT deployment `dpl_FKYnUpfezyAusSbt3SQiKmwKd4HZ`: 459 Node tests passed, plus 498 strict live discovery checks and 48 legacy-alias checks with zero failures. Production `main` has not advanced. The main audit's 57 and dedicated legacy audit's 18 custom-header observations are N/A for provider-generated 308 stubs; content-response checks remain strict |
| Latest UAT documentation release | Documentation-only source `d36804ac543ae12c3e56a36daa7fc5a2151ddd7f` is READY as `dpl_HLnwrCdsnCoLZ8ywVUq5vVMka8x5`. Seven release smoke checks pass: homepage status/canonical/noindex, public manifest status, unchanged material hashes/modification dates, every UAT page noindex and no indexable sitemap URLs. Runnable-source verification remains the `a7ff9f0` evidence above |
| Production website and submissions | No production website promotion or indexing notification has been performed during this backend setup. A production build must use the tested source with production configuration, followed by actual canonical/robots/sitemap/Markdown/schema verification and provider submission receipts |

Production remains in progress. A real production Google callback and owner
sign-in, matching private runtime/Vault configuration, required provider
configuration and production website deployment/submissions are not established
by database or saved-source checks. No production test registrations, attendance,
emails, invoices, payments or account deletions were fabricated to close these
gates. Financial activation has not been performed.

With billing paused, a new enrolment omits the fee-policy consent snapshot and
its approval creates no billing account. Enabling billing later does not
backfill those accounts or replay acceptance. Later collection must preserve
the current consent boundary rather than manufacturing a financial agreement.

## 20 November 2026 — Production configuration and owned financial intake

This entry supersedes the earlier setup snapshot for the boundaries below.
The tested UAT source is now released on production. The configuration,
automation, published-domain sign-in and discovery evidence below is verified.

| Boundary | Verified state |
| --- | --- |
| Tested source and UAT website | `6960feccbb75f7a5bc59aa0d75479c2990963f3c` is READY on `uat.letsaimit.com` as `dpl_7QxpWfYBtUKwttqBHnzUKZ2wHxGM`. All 478 Node tests, frozen Deno checks for all five functions, the prerendered build and all 59 asset checks passed. |
| Same backend source on both targets | UAT `nlgfcmywgwibvmbsgkox` and production `ktsrkjfysdqxangssrbf` now have the 19-migration source set and five ACTIVE functions with `verify_jwt=false`. Backend artifact digest: `b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`. Existing history was not replayed or fabricated. |
| Incremental database application | Applied only `20261119195608_owned_billing_webhook_intake.sql` to UAT first, verified it, then applied the same bytes to production. Migration SHA-256: `4c158afd50a5e919eddf2c916d18d7134eeb10cf804171f829115a251456845c`. Each guarded transaction required the expected old intake body and absence of the new signature, then reloaded the Data API schema. Both new and retained RPC signatures have exact source bodies and service-role-only execution grants. |
| Financial ownership boundary | The existing raw-body HMAC check precedes local provider-ID, signed billing receipt/UUID and billing-note checks. Only unresolved payment/refund events can make at most two exact native provider GETs within one four-second deadline. The existing durable reconciliation flow then accepts local events, preserves early local races and deduplicates retries. Foreign events create no receipt, job or financial row; missing associations and provider failures remain retryable. This enforces the existing separation between target business data without an added router, service or model stage. |
| Database source comparison | Production's 116 functions, including bodies, attributes and grants, and all six policies match the isolated 19-migration source baseline exactly. UAT has 115 byte-identical functions and one pre-existing helper whose declarations and JSON constructor lines are joined differently. Its SQL tokens and string literals are identical, so all 116 functions have the same semantics; all six policies match. No unrelated function was rewritten. The full fresh-production acceptance passed with all dispatch gates disabled and Auth still empty before real owner sign-in. |
| Deployed source and runtime bundles | All five function trees were deployed through the official CLI to each explicit target. Independent downloads match all 21 runtime/configuration source entries. The five compiled EZBR bundle SHA-256 values are identical between UAT and production. The API collector omits the two function-local dependency lockfiles and the outer repository lock; runtime/config source and cross-target bundle equality do not establish full equivalence to that repository dependency lock. |
| Safe probes and retained records | Five GET requests returned 405 and five unsigned POST requests returned 401 on each target. The deletion POST used a synthetic request shape without a bearer and stopped before live-user or database calls; an initial empty-body request correctly returned validation 400. No signed webhook fixture, worker drain, test registration, email, invoice or payment was used. UAT's eleven original webhook receipts retained the same aggregate hash; financial, student and Auth counts were unchanged. One billing job was added by its existing active minute scheduler during observation. Production business and queue tables remained empty. |
| Core runtime and routing | Production has a fresh worker bearer matching its own private Vault binding, its own notification/billing worker URLs and production dashboard origin. Its webhook signing secret is independently generated. Four expected minute schedules remain active. No UAT business records or Auth identities were copied. |
| User-selected Google client reuse | The user explicitly chose to reuse the existing UAT Google client. The original credential source was verified with HMAC before provisioning; production's Supabase Google provider is enabled and matches that original source. The production Supabase callback and production application origin were added in Google Console while retaining UAT's entries. The Google provider's additional boolean options retain the same disabled defaults on both targets. The separately prepared production Google project has verified branding but is unused; no client was created there. |
| Google policy exception | The shared testing/production client is a user-selected exception to Google's published [separate-projects requirement for testing and production](https://developers.google.com/identity/verification/authentication-policy-compliance#use-separate-projects-for-testing-and-production). Its successful configuration and sign-in do not establish compliance with that requirement or transfer approval between projects. The public brand remains **LetsAimIt**. |
| Real owner Google journey | A local loopback application built with the production configuration completed the real Google sign-in. Admin showed Live, one protected Team owner and zero Register, Students and Billing records. Production Auth independently confirmed one real Google owner identity and zero business rows. At 390 px, the page had zero horizontal overflow, Plus Jakarta Sans, 16 px form text and 46 px input controls. The temporary loopback Admin callback was then removed from Supabase; the only allowed application callback is again `https://letsaimit.com/admin/`. This verifies the production backend sign-in journey through the local production-profile application, not a published production website release. |
| Gmail credential and connection check | The explicitly authorized transfer copied only `SMTP_PASSWORD` from the existing UAT sender configuration to production through an authenticated, expiring, one-time RSA-encrypted helper. Target credential digests matched; the helper was deleted and no secret values were logged. A Gmail SMTP LOGIN followed by QUIT succeeded without sending mail. An actual temporary production Edge helper then passed SMTP connection/TLS/authentication (`verify()` only) and a read-only Razorpay GET (2xx) in 3,688 ms. Its eight guard/redaction mocks and frozen Deno check passed. The authenticated, expiring helper was deleted; all five existing function versions/bundle hashes and all secret digests were unchanged. No SMTP MAIL/RCPT/DATA or provider write occurred. This is connection evidence, not parent-inbox delivery evidence. |
| Razorpay configuration | The original merchant key ID/secret sources match UAT by digest and were independently provisioned on production. A fresh production webhook signing secret is bound to listener `U2ADlQj6m3IaEn`, for the nine configured events at `https://ktsrkjfysdqxangssrbf.supabase.co/functions/v1/razorpay-webhook`. After the owned-intake migration and runtime rollout passed on both targets, the production listener was activated at 20:51 UTC on 19 November. Independent API readback confirmed its exact URL, nine events, existing secret and active state; the UAT listener was unchanged. The production Edge provider check also passed. No charge or real payment was initiated. |
| Production activation | After the real owner login, the exact 19-migration source/grant guard passed with one Auth owner and all 21 business tables empty. Enabled notification dispatch, billing, manual coaching mail and automatic parent-attendance mail to match UAT. Interactive coaching mail and `COACHING_DYNAMIC_EMAIL_READY` remain false; late fees remain disabled at zero. Owner, business counts, function/grant fingerprints and all four minute-schedule definitions were preserved. The production-profile Billing workspace refreshed to Live without its setup-pending notice. |
| Scheduled execution | All four unchanged minute jobs succeeded in the observed window. Notifications and billing produced four HTTP 200 scheduled responses with zero counters; coaching/deletion correctly remained idle with empty queues. Authenticated empty calls to all four workers also returned 200 with zero work. Owner, security/grant fingerprints and all schedules were preserved. The notification worker created one empty digest-window bookkeeping row and advanced its cursor; all twenty business/outbox tables stayed empty. |
| Published production release | Fast-forwarded the complete tested UAT release to `main` as `58cad26d0f21af74610b35f4539a64e0695a9e4b`. UAT deployment `dpl_4CyDgucKft7zYboaqHuG7vVDmSWC` passed all 478 tests and its canonical/noindex/material-date smoke checks before promotion. Production rebuilt the same source with production configuration and is READY as `dpl_253Z8W6P7EDRDcsF4MBGSbbjxXdY`; an independent domain lookup resolved `letsaimit.com` to that exact deployment/SHA. Both targets retain the same public material hashes/dates. Later evidence-only descendants retain this runnable implementation. |
| Public-domain owner and mobile journey | On `https://letsaimit.com/admin/`, the actual approved owner completed Google sign-in through the existing **LetsAimIt** logo/name/policy screen. Admin showed Live and the protected owner. Billing opened with no setup-pending notice. Students showed both alphabetically ordered societies and All societies selected. At 390 × 844, document width stayed 390 px, date text was 16 px and controls were 46 px tall; the viewport was restored. No browser warnings/errors were captured. No business write was performed. |
| Public discovery verification | 521 strict checks passed with zero failures across 86 public GETs, maximum six concurrent requests. All ten public routes, self canonicals, metadata/schema, exact sitemap coverage/ISO dates, robots, LLM/Markdown alternatives, legacy aliases, real 404 responses and public key verification passed. The deployed browser entry uses only the production Supabase host. Fifty missing custom-header observations on Vercel-generated redirect stubs are N/A; content targets retain strict checks. |
| IndexNow | The production post-deploy script passed every live gate. Its first response was 202 (key validation pending); a bounded retry returned HTTP 200 and recorded successful receipts for all ten URLs in the ignored persistent local state. Accepted notifications do not prove indexing. |
| Google discovery | Submitted `https://letsaimit.com/sitemap.xml` through the verified Search Console domain property. The provider detail page reported **Sitemap processed successfully**, last read 20 November 2026, ten discovered pages and zero videos. This is a manual Search Console receipt, not an API-token receipt. Current pages have zero Google Indexing API-eligible JobPosting/live-video URLs, so no unsupported URL_UPDATED request was sent. The script still reports its missing Google API token honestly; the legitimate Google sitemap operation was completed through the authorized UI. |
| Verification limits | Actual parent-inbox delivery and the user's real payment journey remain reserved for the user. SMTP connection/authentication, live read-only provider access, configured event intake, automated mocked financial/email flows and empty scheduled recovery were verified. Scheduled AMP/interactive email stays paused on both targets. No test registration, attendance, message, invoice, charge or account deletion was fabricated for release verification. |

Private credential values, private credential-source paths, owner email and
temporary transport tokens are intentionally excluded from this record.

The sanitized release receipt is [deployment/release-evidence/2026-11-20-production.json](../deployment/release-evidence/2026-11-20-production.json). The evidence-only commit can be a descendant of the verified application release; it changes no runtime source or material content dates.

## 20 November 2026 — Matching approved admin access

At the user's explicit request, added the three missing UAT-approved identities
to production as regular admins. Independent reads now confirm the same four
approved identities on both targets. The existing protected production Owner
and every pre-existing membership field are preserved; UAT owner flags were
not copied to production.

Nine post-change checks passed: exact membership-set equality, three added
non-owners, preserved prior memberships and sole protected Owner, unchanged UAT
memberships, unchanged Google/current-membership authorization functions, RLS,
policies, triggers and grants, and unchanged Auth/business/outbox counts.
No Auth identity, registration or financial record was copied or fabricated.
No email, worker drain or payment was triggered. This was a target configuration
update; no schema migration or application deployment was required. Other
accounts' actual sign-in is not claimed: each uses its own real Google login.
Private admin identities are omitted from this maintenance record.

## 20 November 2026 — Requested four-blog email

The user explicitly requested the four public blog cards be emailed to all
users and admins. The production-only audience contained one active confirmed
Auth user, no saved guardian registrations and four approved admins. Removing
the duplicate owner/admin occurrence produced four unique recipient addresses.
Deleted accounts and existing exclusions were checked; no UAT test contacts
were included. No registration privacy consent was relabeled as newsletter
consent.

Used the supplied React Email skill to create a reusable isolated template,
with the four existing titles/summaries/original links, table layout, public PNG
icon, brand palette, font fallback and plain-text alternative. Final HTML was
12,950 bytes; desktop and 390 px previews passed. The template and independent
content review matched all four source cards. HTML SHA-256:
`e8692008e38d7db517e61eef6a18a84e1a0db3f7f01a71bab743701d21090d99`.

The connected Gmail and available browser mailbox were different accounts
from the approved sender, so neither was used to send. A fixed, authenticated,
expiring one-off production operation used the existing LetsAimIt SMTP sender
without exporting its password. It accepted only the fixed four recipients and
reviewed HTML/plain text. A durable local state marked every recipient in-flight
before its single attempt and blocked blind retries. Guard/malformed-input,
fixed-content, expiry, state and frozen Deno checks passed before sending.

All four messages were SMTP-accepted once with zero uncertain or unattempted
recipients. Each message contained one recipient, protecting the others'
addresses. The temporary endpoint and its private workspace were removed.
All five original function fingerprints and all stored secret digests were
unchanged. No permanent mailer, schema, worker, schedule or application release
was added. SMTP acceptance does not establish inbox placement or reading.
Private recipient addresses are omitted from this record.

## 20 November 2026 — Corrected email spacing and requested resend

The user reported poor narrow-screen spacing and explicitly requested a resend.
The original received Gmail message was inspected: its body used 15/25 px;
the screenshot alone did not establish justified word stretching as the cause.
Reduced the gutters and section padding, removed label tracking/non-breaking
separators and the forced headline break, and used stable Arial/Helvetica email
typography. Body copy is now 16/24 px and title links 19/25 px. Every visible
text element and TD has explicit left alignment and zero word/letter spacing;
the fluid container has no fixed minimum width or horizontal outer padding.

The receiving-host regression initially exposed that React Email placed some
Section typography on its table while its TD retained host styles. The renderer
now repeats only the intended seven typography defaults on TDs, preserving all
padding, non-style attributes, links, images and the four original previews.
The head-stripped fixture, inheriting justification and expanded spacing,
passed at 320, 375, 390 and 414 px with 30 visible text nodes checked at each
width and zero horizontal overflow. Independent content/normalization review
passed. Final HTML is 21,102 bytes, SHA-256
`28bc3369f1576fae1d88b4c43dd7e2e389c1fce369a16682fa0c33f80a108722`.

The production audience was refreshed and matched exactly the previous four
recipient hashes. A distinct corrected campaign/state was created. One of
those four received its single correction first; its actual Gmail message
matched all four titles, summaries and original links, with Arial 16/24 px,
left alignment and zero expanded word spacing. A 490 px Gmail pop-out also
kept the measured content inside the viewport. This is actual received Gmail
web evidence plus separate phone-width fixture evidence, not a native Android
or iOS Gmail-app test. The remaining three were sent only after that receiving
check, with one corrected attempt per recipient and separate receipts from the
original campaign.

All four corrected sends were SMTP-accepted, with zero uncertain or unattempted
recipients. Both temporary sending endpoints were removed after their phases;
the five original functions and stored secret digests remained unchanged.
No additional recipient or unrelated test email was introduced. The corrected
subject is **Coach Dhiraj’s reading list | LetsAimIt**. One Gmail receipt is
observed; SMTP acceptance is the verified boundary for the other recipients.

## 20 November 2026 — First-party articles and corrected blog schema

Following the user's request to complete the visibility-audit actions, published
four original **LetsAimIt team** guides. These cover a first football session,
encouragement without pressure, training-preparation questions and a first
community match. The hub now states the publication model clearly; Dhiraj's
five attributed LinkedIn previews retain their original links and known dates.
No new guide is represented as written or reviewed by Dhiraj. Undated off-site
works are WebPage references rather than incomplete SocialMediaPosting rich
results. The original Markdown label/date separator is also corrected.

Application source `59133d7`, with reviewed discovery baseline
`c2743379511e35a45a40f894135d58cc29039a54`, passed 479 Node tests and verification
of all 59 approved assets. Both target-profile builds cover 14 public pages,
zero orphans, matching material hashes/dates, production-only indexing and
complete metadata, graph, sitemap and Markdown output. Modification dates derive
from the committed source; the nine unchanged public pages keep their old dates.

The same tested source was fast-forwarded through `uat` and `main`, under the
user's prior explicit UAT-and-production approval for this SEO work. UAT
deployment `dpl_5vkSihYv147W9q5fFRb5z8NFjGXp` and production deployment
`dpl_3bJGYJeS1Mxw7LarUy4Yd75xqe1Y` were READY on their canonical domains.
GET-only checks passed: UAT 666 public +35 article checks; production 625 public
+35 article +8 compiled-backend configuration checks. All canonical, content,
schema, provenance and final-response checks stay strict. The 81/54 nonapplicable
header observations concern Vercel-generated redirect stubs, not HTML documents.

Chrome checks at 1470 and 390 px verified hub-to-article reading, contents anchors,
related guides, retained LinkedIn filters and correct metadata after navigation.
Production phone-width reading has 17 px left-aligned body copy, loaded images,
one H1 and no horizontal overflow. No application console errors were observed.
This is responsive Chrome evidence, not native iOS/Android testing.

Google's stored Blogs inspection now reports **Page is indexed**, with Googlebot
smartphone's successful crawl at 13:33:26 and the inspected URL selected as
canonical. That crawl predates this release and still carries the former three
warnings. The **fresh 14:04 live test of the corrected hub has no such warnings**
and one valid breadcrumb. The first new guide's 14:06 live test is also available
to Google with a valid breadcrumb and no displayed warnings. All four new guides
pass the separate full-body/Article/author/date/image/breadcrumb HTTP checks.

Search Console confirmed one post-release priority crawl request for each of the
changed hub and four new guides. The resubmitted sitemap shows **Success · 14
discovered pages**. IndexNow returned HTTP 200 for the five changed URLs; nine
unchanged URLs were retained without resubmission. The scripted Google-token path
is still unconfigured; its supported sitemap operation was completed through
the verified owner UI, without extracting browser tokens. All 14 ordinary URLs
remain ineligible for Google's restricted JobPosting/livestream Indexing API.
These receipts do not establish new-article indexing, rankings or an updated
AI Overview. The original 120-query matrix remains the pre-release baseline.

The backend source digest remains
`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`
(19 migrations, five functions). No migration, credential, sender, worker,
registration, payment or authentication setting changed. Production's rebuilt
public bundle independently targets its own backend. No email or payment was
triggered; authenticated journeys were not repeated for this public-content edit.

Sanitized evidence: [blog article release](../deployment/release-evidence/2026-11-20-blog-articles.json).
A documentation-only descendant can carry this receipt while preserving the
tested runtime and discovery hashes; final domain/source binding is checked
separately after that evidence commit.

## 20 November 2026 — Bengaluru and society search destinations

Added five distinct public destinations: a Bengaluru hub, football and basketball
pages, and one page each for Nambiar Bellezea and Nambiar Ellegenza. Their
location references use the developer's public society information; coaching
arrival, batch timing, fees and visitor entry remain matters to confirm with the
coach. Society map-search links are labelled as society locations rather than
verified LetsAimIt pins. The connected graph describes Services and real Places,
without fabricated branches, coordinates, opening hours, reviews or rankings.
Home, Programme, Societies and contextual links expose all five pages.

The separate 200-query matrix covers 150 Bengaluru and 25 queries per society.
It retains 112 supported facts/guides, 31 content gaps and 57 access/availability
checks as planning classifications. Eight exact phrases have actual Semrush
India estimates; the other 192 have no measured volume. No query-level LetsAimIt
Google position was measured, and publication does not turn these into 200
ranked queries. The searchable report, Markdown, CSV and JSON are in `docs/`.

Feature source `0f5533e` and reviewed baseline
`e367793c2220877ee244af01e58bcf44d0cffbb6` were tested on UAT and then promoted
from the same source to production under the user's earlier explicit instruction
for both targets. The implementation passed 480 Node tests; the final content
adjustment passed 16 focused discovery/schema/routing tests. All 59 approved
assets and both target-profile builds passed. Both inventories contain 19 public
pages, zero orphans and matching material hashes/dates. Eleven unchanged public
pages retain their previous dates; eight pages have changed content.

UAT deployment `dpl_9uYF39WnMFv4ZuBKkA3zyata7GyE` and production deployment
`dpl_6qZCdmVPhzThmtkRvtGumVX7njSi` were READY on their canonical domains at
the tested source. GET-only checks passed: UAT 876 public +49 local-page checks;
production 825 public +49 local-page +8 compiled-backend checks. The 111/74
not-applicable header observations concern Vercel-generated redirect stubs;
canonical HTML, redirect destinations, real 404s, content, schema and target
robots checks remain strict. All five full page bodies and visible FAQs are
present in the server-generated HTML. UAT remains noindex; production permits
indexing for all 19 public canonical URLs.

IndexNow returned HTTP 200 for the eight changed URLs and retained 11 unchanged
receipts. The existing Google sitemap URL now serves the complete 19-page
inventory. A fresh Google Search Console submission, local-page inspection or
crawl-request receipt was not observed: Chrome detached and the fresh browser
inventory failed, including after a runtime reset. The script reports the
missing Google API access token explicitly. All 19 ordinary content pages remain
ineligible for Google's restricted JobPosting/livestream Indexing API. The
previous 14-page Google sitemap receipt remains historical evidence, not proof
that Google has processed the new five pages. No new rendered desktop/phone
journey is claimed while browser access is unavailable.

The user reports no existing Google Business Profile and requested preparation.
The [setup pack](GOOGLE-BUSINESS-PROFILE.md) and structured draft are ready, with
the true public name, phone, website, description and service copy. No listing
has been created or verified. The owner subsequently confirmed availability every day, 09:00–21:00 IST;
that is saved in the draft separately from coaching batch times. Actual
operating-base/model, in-person availability and authority for recurring classes
are not established by the website; those facts and a working owner session
remain pending. The supplied third-party corporate record
does not establish a Bengaluru venue, so its Haridwar registered office was not
used as a coaching address or added to public Organization schema.

The backend source digest remains
`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`
(19 migrations, five functions). No backend code, migration, credential, sender,
worker, payment or Auth configuration changed. Production's rebuilt browser
bundle independently targets its own backend. No email or payment was triggered;
authenticated journeys were not repeated for this public-content release.

Sanitized evidence: [local search release](../deployment/release-evidence/2026-11-20-bengaluru-local-search.json).
A documentation-only descendant carries the publication state and this receipt;
its final source/domain binding is checked without repeating unchanged runtime
tests or search-engine notifications.

## 20 November 2026 — Google Business Profile created; on-site verification deferred

Direct Chrome access recovered through the owner's Ankit profile. The intended
Google account was observed before creating a single LetsAimIt service-area
profile. The actual Google Terms step was accepted after the owner's explicit
action-time confirmation. No existing unrelated business was changed.

Google verification-location reference `13563727347976792389` and search-profile
reference `14308864416347416466` now identify the created profile. Sports school
was selected from Google's category dropdown. Name, phone, website, WhatsApp,
Narayanaghatta and Gopasandra service localities, Basketball and children's
football service names, the factual programme description, and owner-directed
09:00–21:00 hours for all seven days were submitted. Google displayed 100%
customisation, followed by an owner dashboard showing **Not publicly visible**.

The owner chose Nambiar Ellegenza as the hidden verification base. PIN560099
was checked against primary-source locality information. No private residential
unit from other browser content was used or stored. The submitted address
reached the video-method selection; a fresh verification session asked for the
address again, so permanent private-address persistence is not claimed.

Google offered **Submit a business video** as the verification method; More
options offered only Verify later. The required continuous on-site recording
must show surroundings, the printed business name and equipment/management
proof. The owner explicitly chose to do the site step later. No recording was
started, video uploaded, review requested or completed verification claimed.
The verification page was left open for the later visit.

An attempted upload of the existing logo was blocked by the Chrome extension's
disabled **Allow access to file URLs** permission. No extension security setting
was changed and no photo was uploaded. Shopfront photography, Google Ads credit
and the Workspace trial were skipped; no storefront, paid account or
subscription was created.

Current provider state and resume links are in the
[Google Business Profile record](GOOGLE-BUSINESS-PROFILE.md) and
[structured setup record](google-business-profile-draft.json). This is an actual
provider-configuration record, independent of the earlier website release.
No application code, database, credentials, website release or public Maps URL
was changed or invented by this setup step.

## 20 November 2026 — Illustrated guides close the 31 content gaps

The owner requested publishing every content-gap answer and promoted L002–L004
to P0. Nine substantial LetsAimIt team guides are now live, alongside the four
existing guides and attributed LinkedIn previews. They cover football and
basketball selection, first sessions, beginner skills, sport choice, society
planning, practice records and school routines. Each former gap maps to an
actual article and exact answer section. The 200-query report now records 143
supported targets, zero unfilled content gaps and 57 genuine access/availability
checks. No rankings, academy accreditation, coach-review claims, unconfirmed
fees/times or fabricated basketball-session photographs were added.

Tested source `df470f71c0d82ab8e62da7097c3eb13fc582e536` passed 481 Node tests,
17 final focused checks, all 68 asset checks and both target-profile builds.
The 59 earlier assets remain byte-identical; four labelled original illustrations
have editable sources, responsive derivatives and a provenance record.
UAT deployment `dpl_CRwoB4TNshMaVnjMYwvZH9cxakgh` and production deployment
`dpl_6r9DPm6g2k9X86KZMAHoboJNx4eg` were READY from that same source with the
correct canonical aliases. UAT passed 1,254 strict public checks; production
passed 1,185. Each target separately passed 787 article checks covering all 13
articles, all 31 answer mappings and 48 unique responsive image URLs. There
were zero failures. The redirect stubs retain 165 UAT / 110 production
not-applicable header observations; final canonical HTML is strictly checked.
Production passed eight compiled-backend checks and targets its own backend.

All 28 public routes have canonical metadata, connected schema, sitemap/Markdown
coverage and zero orphans. UAT remains noindex; production is technically
indexable. The nine new guides passed Chrome responsive checks at 390 × 844.
The actual production P0 guide was visually checked at 390 px with a loaded
hero, one H1 and no horizontal overflow; the temporary viewport was reset.
Hub-to-guide navigation and a contents link were exercised. This is responsive
Chrome verification, not a physical-device or private parent-session test.

IndexNow accepted the ten materially changed URLs (nine guides plus the blog
hub) with HTTP 200; 18 unchanged pages retained their reviewed hashes and dates.
Google Search Console, in the existing verified owner account, showed “Sitemap
submitted successfully” for the refreshed 28-URL sitemap. The last displayed
Google discovered-page count was 14, which is not replaced with our inventory
count. Both selection guides received “Indexing requested” priority-crawl
receipts. The football guide's previous inspection state was “Discovered –
currently not indexed”; basketball was “URL is unknown to Google”. The script
has no GOOGLE_ACCESS_TOKEN, so the native owner-UI sitemap receipt is recorded
separately. All 28 ordinary pages remain ineligible for the restricted Google
Indexing API. Submission receipts do not establish inclusion or ranking.

The approved square LetsAimIt runner mark was exported unchanged and uploaded
to Google Business Profile. Reopening the gallery showed Logo / “Change logo”.
The owner explicitly deferred the required physical on-site verification video;
Google still withholds public visibility until verification. No private unit
address or invented storefront claim was used to complete the upload.

Backend source remains unchanged at digest
`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`
(19 migrations, five functions). No backend configuration, secrets, email sender,
payment operation or business records were changed by this content release.
See the [sanitized release evidence](../deployment/release-evidence/2026-11-20-editorial-content-gaps.json).
The publication/report receipts are a documentation-only descendant; its final
provider source/aliases and unchanged material hashes/dates are checked separately.

## 20 November 2026 — Google visibility correction, not a release

The owner challenged the earlier completion wording with two Google screenshots.
The content-publication work was complete; the requested search-visibility
outcome was not. The report now names that outcome incomplete, separates content
availability from URL indexing and query visibility, and records exactly two
observed query pages rather than implying a 200-query rank measurement.

At approximately 12:46 UTC / 18:16 IST, the owner's existing signed-in Google
pages for “best football coaching in bangalore” and “football coaching in
Bengaluru for children” contained no LetsAimIt name/link in their populated
loaded result regions or visible AI Overviews. The first had Top rated active;
the second included Google's Bangalore-spelling results. No universal or numeric
rank, full top-100 scan, traffic result or other198-query observation is inferred.

A fresh Search Console inspection now shows the P0 football-choice guide
**indexed**, successful smartphone fetch, crawling/indexing allowed and the
inspected URL selected as canonical. Its last-crawl display was20Nov2026
17:57:58. That supersedes its earlier pre-request discovery state. The separate
football service page is **Discovered — currently not indexed**, with no last
crawl displayed. Both URLs independently returned200 and their own canonical
and index/follow directives. A single crawl request for that unindexed service
page was accepted into the priority queue; the inspection remains not indexed
at the recorded check.

See [the correction record](GOOGLE-VISIBILITY-VERIFICATION.md) and
[structured observations](../deployment/release-evidence/2026-11-20-google-visibility-verification.json).
No public app/backend/configuration change or production deployment is claimed.
The internal report passed generator integrity (200 rows, exact JSON embedding,
200 Markdown query links) and JavaScript syntax checks. Local file-protocol
browser preview was blocked; no workaround was attempted and no rendered-report
QA is claimed. Fresh Google/Search Console observations are independent of that
local preview. Owner screenshots stay in the ignored local evidence folder.

## 20 November 2026 — Bangalore football/basketball SEO & AEO/GEO release (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | User requested SEO + AEO upgrades for `best football academy in bangalore` and related searches, then `"merge and deploy"` — routed strictly to **UAT** (`uat` → `https://uat.letsaimit.com`) per project agreements. Production (`main` → `https://letsaimit.com`) was not mutated. |
| Tested application source | Implementation `81dc43f` + reviewed discovery baseline `d196ed38c2bad265da1c8bd84325e19b1ac9e5c7`, fast-forwarded into `uat`. |
| SEO & AEO/GEO upgrades | Added dual **Bangalore / Bengaluru** titles, descriptions and visible copy across `/` and all five `/bengaluru/` local pages plus both choosing guides (`50–60` char titles, `150–160` char descriptions, zero `#1` / fabricated claims). Added first-60-word entity-predicate intros, question-mirrored H2s, responsive semantic HTML comparison and quick-facts `<table>` blocks, and visible `<details>` FAQs on both choosing guides. Enriched connected JSON-LD (`Organization.areaServed` with `alternateName: "Bangalore"`, `contactPoint`, `knowsAbout`; Coach Dhiraj `hasCredential` ×4; `WebPage.speakable`; article `FAQPage`). Expanded `robots.txt` to explicitly list `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` alongside all search/citation bots; categorized `/llms.txt`; added `/.well-known/ai-catalog.json` (28 public routes, zero private paths). Strengthened site-wide footer and contextual `RelatedPages` links to all five Bengaluru local pages and the P0 football guide. |
| Automated checks | All **481 Node tests** (including expanded SEO/schema/discovery assertions), **13 Python indexing tests**, and **68 asset checks** passed. Both production-profile (28 indexable) and UAT-profile (0 indexable / `noindex`) builds matched all 28 material content hashes and `lastmod` timestamps identically, with zero orphans. |
| UAT deployment | Vercel **`dpl_FL1dZGp1szenJxfTxXHo36zbYKav`**, `READY`, commit `d196ed3`, alias `https://uat.letsaimit.com`. Verified live HTTP 200 and `noindex, follow` on `/blogs/choosing-football-coaching-bengaluru/` and `/bengaluru/football-coaching/`, comparison/quick-facts tables, interactive FAQ accordions, footer links, full JSON-LD graph, `/robots.txt`, `/llms.txt`, and `/.well-known/ai-catalog.json`. Desktop (`1470px`) and mobile (`390×844`) responsive checks passed with zero horizontal page overflow and zero console errors. |
| Live Search Console & GBP evidence | Verified in signed-in Chrome (`ankitkumarsingh97593@gmail.com`): production sitemap now shows **Success · 28 discovered pages** (up from 14); **7 inspected local/guide URLs are indexed** (`/bengaluru/`, `/bengaluru/football-coaching/`, both choosing guides, and 3 additional guides); priority crawl requested for `/bengaluru/basketball-coaching/` and `/bengaluru/nambiar-bellezea/` before hitting GSC daily quota on `/bengaluru/nambiar-ellegenza/`. Saved and read back both GBP service descriptions (`Children's football coaching` 188/300, `Basketball` 177/300) and audited Google's live category dropdown (`Sports school` retained). Bing Webmaster Tools not yet signed in. |
| Backend & production parity | Backend artifact digest unchanged (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, five functions). No database, secret, email or billing changes. |
| Production promotion (explicit user instruction) | Fast-forwarded tested UAT release `e57880ef1b5630be3b74f687bf491e9b6b25c714` (runtime source `d196ed3`) to `main`. Vercel Production **`dpl_8qpPFHoYcFKzpBPWwbzf2xEQcZVC`** is **`READY`** on `https://letsaimit.com`. Live checks confirmed HTTP 200 + `index, follow, max-image-preview:large` + new Bangalore/Bengaluru titles, tables, FAQs, JSON-LD (`Article`, `FAQPage`, `SpeakableSpecification`, `Bangalore`, 4 `hasCredential`), `/robots.txt` (all 14 search/AI bots + sitemap), `/llms.txt`, and `/.well-known/ai-catalog.json` (28 pages). Compiled JS bundle (`/assets/index-C2-0STIB.js`) targets production Supabase `ktsrkjfysdqxangssrbf` only (zero UAT ref). AI crawler User-Agent checks (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `PerplexityBot`, `GPTBot`) all returned HTTP 200. |
| Post-deploy discovery receipts | `scripts/force-index.py --submit` passed all live gates (`liveVerified: true`, 28 URLs) and **IndexNow accepted 28/28 changed URLs** (`pending: 0`). Resubmitted `https://letsaimit.com/sitemap.xml` via owner-verified Search Console UI (`Success`, 28 discovered pages, 20 Nov 2026). Scripted Google API token remains unconfigured; all 28 pages remain ineligible for Google's restricted JobPosting/livestream Indexing API. |
| Live Google visibility snapshot (20 Nov, ~21:08 IST) | `site:letsaimit.com`: 20 URLs shown (including `/bengaluru/nambiar-bellezea/`, `/bengaluru/football-coaching/`, `/bengaluru/`, both choosing guides). `LetsAimIt Bengaluru`: **#1–#5 & #7** + AI Overview citing 4 pages. `football coaching Nambiar Ellegenza`: **Google AI Overview #1 lead citation** + **#1, #2, #3, #4, #9** organic. `football coaching Nambiar Bellezea`: **#1 organic** (`/bengaluru/nambiar-bellezea/`, above Sporthood #2). Broad citywide `best football academy in bangalore`: not yet shown (dominated by BFC Soccer Schools, Decathlon, RFC, Real Madrid Foundation, Alchemy since 2013 — requires verified GBP, real parent reviews, off-page backlinks/citations and domain age). |

## 21 November 2026 — Blog Hub & Article UI redesign (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"okay prod pe bhi sync krr do"`) after reviewing desktop and mobile previews of the redesigned blog UI. Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first, then promoted the exact tested source to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | UI implementation `bb3598e` + refreshed discovery baseline `4c7a98947cef290cea1595bd45193a210b6157ec`, fast-forwarded identically into `uat` and `main`. |
| Blog UI changes | Rebuilt `/blogs/` (`src/pages/Blogs.jsx`) with a centered 2-line hero heading, asymmetric 2-column featured bento (full-bleed lead photo card + 2 stacked white spotlight cards with dark-green square arrow buttons), centered 3-column **"Resources for Sports Parents"** grid with topic filter pills (defaulting to `All` so all 13 guide links stay in SSR HTML), and **"A Coach’s Reading List"** 3-column grid for Coach Dhiraj's 5 attributed LinkedIn posts/articles. Rebuilt `/blogs/<slug>/` (`src/pages/BlogArticle.jsx`) with breadcrumbs, rounded hero banner (photo and sage editorial illustration variants), overlapping white header card with centered floating pill author bar (`By LetsAimIt team`, date, `/coach/`, Instagram, WhatsApp icon links), category pill + deterministic read time (`src/features/blog/articles.js`), and centered reading column retaining `.blog-article-intro` (`SpeakableSpecification`), TOC, semantic tables, inline figures, FAQ `<details>` accordions, Further reading, and 3-column **"Keep reading"** grid — all in LetsAimIt's **Plus Jakarta Sans** typography and `#143e35` / `#c5f66b` / `#e5ecd9` palette (`src/features/blog/blogs.css`). |
| Automated & visual QA checks | **481 / 481 Node tests**, **68 / 68 asset checks** (`20,506,971` bytes), and both UAT-profile and production-profile builds passed (34 prerendered routes, 28 public pages, 0 orphans). Chrome visual QA at desktop (`1440×900`) and mobile (`390×844`) verified `0px` horizontal overflow, `0` console errors, crisp arrow strokes (`2/2` square buttons + `16/16` inline CTAs), `+37px` desktop / `+31px` mobile caption clearance above the floating author pill on illustrated guides, and single-row compact author pill on mobile. |
| UAT deployment | Vercel `letsaimit` deployment `GvWcYk5XGX3Lb1dGLxxqeeVRjwoQ` (`success`, `2026-11-21T05:56:54Z`) from `4c7a98947cef290cea1595bd45193a210b6157ec`, live on `https://uat.letsaimit.com`. Verified HTTP 200 and `noindex, follow` on `/blogs/`, `/blogs/choosing-football-coaching-bengaluru/`, and `/blogs/choosing-basketball-coaching-bengaluru/` with redesigned DOM markers (`blog-bento`, `blog-square-arrow`, `blog-article-card`, `blog-author-pill`, `blog-article-banner--illustration`). Compiled JS bundle (`/assets/index-Ch8za5Oo.js`) targets UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`); CSS (`/assets/index-B2ex8Dno.css`) verified with `blog-bento`, `blog-author-pill`, and `1.85px` arrow stroke rules. |
| Production deployment | Vercel `letsaimit` deployment `2CY7PzxwbiBPk5wxxNio4qJhdvJB` (`success`, `2026-11-21T05:59:26Z`) from the exact tested source `4c7a98947cef290cea1595bd45193a210b6157ec`, live on `https://letsaimit.com`. Verified HTTP 200, self-canonicals, and `index, follow, max-image-preview:large` on `/`, `/blogs/`, `/blogs/choosing-football-coaching-bengaluru/`, and `/blogs/choosing-basketball-coaching-bengaluru/` with all redesigned DOM markers and JSON-LD (`SpeakableSpecification`, `FAQPage`, `BreadcrumbList`). Discovery endpoints `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and `/.well-known/ai-catalog.json` all returned HTTP 200. Compiled JS bundle (`/assets/index-Djx-Neh1.js`) targets Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`); CSS (`/assets/index-B2ex8Dno.css`) verified HTTP 200. |
| Post-deploy discovery receipts | `scripts/force-index.py --submit` verified all 28 live production URLs (`liveVerified: true`) and **IndexNow accepted 14/14 changed blog URLs** (14 unchanged, `pending: 0`). Scripted Google API token remains unconfigured; all 28 pages remain ineligible for Google's restricted Indexing API. Provider receipts acknowledge notification only and do not establish indexing or ranking. |
| Backend & production parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. |

## 21 November 2026 — 10-Category Bangalore Search-Query Universe (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"merge and deploy both prod and uat"`) after reviewing the full 10-category Bangalore SEO + AEO search-query universe. Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first, then promoted the exact tested source to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `3e8b51d` + refreshed 34-page discovery baseline `21790402c4f9353d4c7c38518e1a888111a12577`, fast-forwarded identically into `uat` and `main`. |
| Search-query universe changes | Expanded the public indexable inventory from **28 → 34 pages** (`40` prerendered routes, `19` blog guides) covering all 10 candidate search categories without inventing branches, fees, timings or star ratings: six new deep SEO+AEO pillar guides (`src/features/blog/guides/query-universe-guides.js`) for age-specific coaching (`5–6`, `7–12`, `5–14`), South-East Bengaluru localities (`Sarjapur Road` & `Chandapura` / `"near me"` access clarity), inclusive girls' football coaching, integrated kids' physical fitness programs, five safe beginner football dribbling drills, and transparent parent feedback publishing all 8 verbatim Frisco, Texas parent stories (`src/features/stories/testimonials.js`). Upgraded titles, metadata, FAQs, schema and contextual cross-links on `/bengaluru/nambiar-ellegenza/` (`Sarjapur Road`), `/bengaluru/nambiar-bellezea/` (`Chandapura`), `/bengaluru/football-coaching/`, `/programme/` (3 new visible FAQs → `FAQPage`), `/societies/` (`Gated Communities`), `/schools/` (`School Football & PE Consultancy`), `/blogs/society-sports-coaching-checklist/`, `/blogs/balancing-sport-and-school/`, `Organization.knowsAbout`, `Service.areaServed` (`Bangalore`), `/llms.txt`, `/.well-known/ai-catalog.json`, and 6 one-hop `308` redirects in `vercel.json`. |
| Automated & visual QA checks | **482 / 482 Node tests** (including new 10-category schema/FAQ/anti-fabrication assertions), **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and both UAT (`0` indexable) and production (`34` indexable) builds passed with `0` orphans and `0` hash/lastmod diffs. Chrome visual QA (`1440×900` & `390×844`) verified `/blogs/` (`19/19` guides HTTP 200, `25/25` images loaded) and all 6 new pillar guides (`0` broken images, `0px` horizontal overflow, `0` console errors, scrollable mobile tables, working FAQ accordions). |
| UAT deployment | Vercel `letsaimit` deployment `6bW52zv6rH8VmG2DHGm8HSUtVCY1` (`success`, `2026-11-21T08:03:12Z`) from `21790402c4f9353d4c7c38518e1a888111a12577`, live on `https://uat.letsaimit.com`. Verified HTTP 200 and `noindex, follow` across `/blogs/`, all 6 new pillar guides, `/bengaluru/nambiar-ellegenza/`, `/bengaluru/nambiar-bellezea/`, `/societies/`, and `/schools/`. Compiled JS bundle (`/assets/index-BE8WdLto.js`) targets UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `5iAN9uzaCikMYJPPeEKtCFsqYQUM` (`success`, `2026-11-21T08:06:11Z`) from the exact tested source `21790402c4f9353d4c7c38518e1a888111a12577`, live on `https://letsaimit.com`. Verified HTTP 200, `index, follow, max-image-preview:large`, self-canonicals and `FAQPage` schema across all 13 checked live routes; verified `308` permanent trailing-slash redirects on all 6 new slugs; verified HTTP 200 for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `PerplexityBot` and `GPTBot`; verified `/sitemap.xml` (`34` URLs), `/llms.txt` (`Sarjapur Road`, `Chandapura`, `girls and boys`) and `/.well-known/ai-catalog.json` (`34` pages). Compiled JS bundle (`/assets/index-D9zwxLaZ.js`) targets Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`). |
| Post-deploy discovery receipts | `scripts/force-index.py --submit` verified all 34 live production URLs (`liveVerified: true`) and **IndexNow accepted 34/34 URLs** (`pending: 0`). In owner-verified Google Search Console (`sc-domain:letsaimit.com`, `ankitkumarsingh97593@gmail.com`, 21 Nov 2026 ~13:37–13:41 IST), resubmitted `https://letsaimit.com/sitemap.xml` → **Sitemap submitted successfully** (**Status: Success · Last read: 21 Nov 2026 · Discovered pages: 34**, up from 28), and all **6 / 6 new pillar URLs** received **Indexing requested** priority-crawl receipts (pre-request state: `URL is not on Google` / unknown). Scripted Google API token remains unconfigured; all 34 pages remain ineligible for Google's restricted Indexing API. Receipts acknowledge notification/queuing only and do not establish final indexing or rankings. |
| Backend & off-site boundary | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. Google Business Profile (`14308864416347416466`) remains **Not publicly visible** pending the owner's on-site verification video, which remains the primary prerequisite for Google Map Pack (`near me`) visibility and live Google parent reviews. |

## 21 November 2026 — Live YouTube Short & `VideoObject` Schema Release (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"merge and deploy both prod and uat"`) after publishing the 34-second Bangalore kids' football YouTube Short (`https://www.youtube.com/shorts/8_t31rp6bQ0`), polishing YouTube Studio metadata under `ankitkumarsingh97593@gmail.com`, and wiring a privacy-first video card + `VideoObject` JSON-LD into the website. Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first, then promoted identically to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `d790252` + refreshed discovery baseline `88bd806dd0f98b57dc747b67f7df1e179bb9cfdc`, fast-forwarded identically into `uat` and `main`. |
| Website & `VideoObject` changes | Added `src/data/youtubeShort.js`, `src/components/YouTubeShortCard.jsx`, and `src/components/youtube-short-card.css` — a privacy-first `9:16` click-to-embed facade (`youtube-nocookie.com/embed/8_t31rp6bQ0?autoplay=1&rel=0`, zero YouTube JS/cookies on initial load) plus direct `Watch on YouTube Shorts` link and Pexels/community attribution. Wired into `/bengaluru/football-coaching/` (`LocalCoaching.jsx`, `local-pages.js`) and `/blogs/football-coaching-sarjapur-road-chandapura-bangalore/` (`BlogArticle.jsx`, `query-universe-guides.js`), emitting verified `VideoObject` JSON-LD (`contentUrl`, `embedUrl`, `uploadDate: "2026-11-21T05:22:19-08:00"`, `duration: "PT34S"`, 2 live HTTP-200 `thumbnailUrl`s, `publisher`, `webpage.video`, `article.video`) in `src/lib/seo.js`. |
| YouTube Studio polish (`@ankitkumarsingh5812`) | Verified live readback on `8_t31rp6bQ0` (`Public`, `playableInEmbed: true`, `isFamilyFriendly: true`, 16 Bangalore/locality/age/girls/fitness tags): fixed Video Location to **`Bengaluru`**, deleted duplicate Draft (`IuxPeoyOJeQ`), saved Country **`India`** + 11 Channel Keywords, published **`LetsAimIt` → `https://letsaimit.com/`** channel link, and posted & pinned CTA comment (`UgxsUtgDn8v59jWmJt14AaABAg`). |
| Automated & visual QA checks | **482 / 482 Node tests** (including new `VideoObject` & Markdown assertions), **13 / 13 Python indexing tests**, **68 / 68 asset checks**, and both UAT (`0` indexable) and production (`34` indexable) builds passed with `0` orphans and `0` hash/lastmod diffs. Chrome visual QA (`1440×900` & `390×844`) verified exact `9:16` poster geometry, click-to-embed `youtube-nocookie.com` iframe mount, visible arrow strokes, `0px` horizontal overflow, and `0` console errors. |
| UAT deployment | Vercel `letsaimit` deployment `4anSbVLmqDFCHx2fnDCksppJFSeL` (`success`, `2026-11-21T17:32:01Z`) from `88bd806dd0f98b57dc747b67f7df1e179bb9cfdc`, live on `https://uat.letsaimit.com`. Verified HTTP 200, `noindex, follow`, `yt-short-card`, `VideoObject`, and `8_t31rp6bQ0` on both pages. Compiled JS bundle (`/assets/index-D6kWZNlV.js`) targets UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `787H742bbcmJG4snzTZWJEr9NAKV` (`success`, `2026-11-21T17:34:32Z`) from `88bd806dd0f98b57dc747b67f7df1e179bb9cfdc`, live on `https://letsaimit.com`. Verified HTTP 200, `index, follow, max-image-preview:large`, self-canonicals, `yt-short-card`, `VideoObject`, and `8_t31rp6bQ0` on both pages. Compiled JS bundle (`/assets/index-CurlXAHi.js`) targets Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`). |
| Post-deploy discovery & indexing progress | `scripts/force-index.py --submit` verified all `34` live production URLs (`liveVerified: true`) and **IndexNow accepted `2/2` changed URLs** (`32` unchanged, `pending: 0`). In owner-verified Google Search Console (`sc-domain:letsaimit.com`, `23:05–23:07 IST`), **`/blogs/football-coaching-sarjapur-road-chandapura-bangalore/` was confirmed newly INDEXED on Google** (crawled `21 Nov 2026, 17:17:44 IST` by Googlebot smartphone, `Breadcrumbs` valid, ~3.5 hours after initial submission), and `/bengaluru/football-coaching/` remained indexed (`Last crawl: 21 Nov 2026, 00:05:13`). Both updated pages received fresh **`Indexing requested`** receipts (`23:06:16 IST` & `23:07:10 IST`) to re-crawl the new `VideoObject` schema. |
| Backend & parity | `backendArtifactDigest` unchanged (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email, or billing changes. |

## 29 November 2026 — Sarjapur Road & Chandapura Kids' Basketball SEO Guide (UAT)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"merge and deploy to uat"`) after reviewing PR #6 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/6`). Routed strictly to **UAT** (`uat` → `https://uat.letsaimit.com`); **Production (`main` → `https://letsaimit.com`) was not mutated**. |
| Tested application source | Feature implementation `df8ea27` + refreshed 35-page discovery baseline `dcc4f42`, merged via PR #6 into `uat` at `10a5cad`. |
| Content & discovery changes | Added public SEO/AEO pillar guide `/blogs/basketball-coaching-sarjapur-road-chandapura-bangalore/` (*Basketball Coaching Near Sarjapur Road & Chandapura*) in `src/features/blog/guides/query-universe-guides.js` (4 sections, Nambiar Ellegenza vs. Nambiar Bellezea locality table, 5 visible FAQs, honest editorial illustration & basketball-instructor transparency note). Added bidirectional contextual links in `src/features/locations/local-pages.js` (`/bengaluru/`, `/bengaluru/basketball-coaching/`, `/bengaluru/nambiar-ellegenza/`, `/bengaluru/nambiar-bellezea/`) and `/blogs/football-coaching-sarjapur-road-chandapura-bangalore/`, permanent trailing-slash redirect in `vercel.json`, updated `tests/seo.test.js` and `tests/discovery.test.js`, and refreshed `deployment/discovery-baseline.json` (**35** public pages, **41** prerendered routes, **0** orphans). |
| Automated checks | **482 / 482 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), production-profile build (`35` indexable URLs, `0` orphans) and UAT-profile build (`0` indexable URLs, `0` orphans, `6` contextual incoming links to the new guide) passed. |
| UAT deployment | Vercel `letsaimit` deployment `FMEejMutT3K2RyzcqywQ4aT2cAp1` (`success`, `2026-11-29T18:08:32Z`) from `10a5cad`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `noindex, follow`, self-canonical, `Article` + `FAQPage` (5 FAQs) + `BreadcrumbList` JSON-LD, comparison table, and editorial illustration on `/blogs/basketball-coaching-sarjapur-road-chandapura-bangalore/`; verified `308` redirect on no-slash URL; verified HTTP `200` + `noindex, follow` + contextual links on `/blogs/`, `/bengaluru/basketball-coaching/`, `/bengaluru/nambiar-ellegenza/`, `/bengaluru/nambiar-bellezea/`; verified UAT `/robots.txt` (no `Sitemap:`), `/sitemap.xml` (`0` URLs), `/llms.txt`, `/.well-known/ai-catalog.json` (`35` pages, `anyIndexable: false`), and `.md` mirror (`7,525` bytes). Compiled JS bundle (`/assets/index-B2Kkgrgk.js`) targets UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production boundary & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email, or billing changes. Production `main` remains untouched at `36e0289` (`https://letsaimit.com/blogs/basketball-coaching-sarjapur-road-chandapura-bangalore/` returns HTTP `404`; production `/sitemap.xml` remains `34` URLs). **Pending explicit `"merge and deploy to prod"`** to promote `10a5cad` to production and submit to IndexNow / Google Search Console. |

## 29 November 2026 — Three-Blog Bangalore SEO Expansion (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (voice request: add two more SEO-indexed blogs, deploy to UAT and prod, and return all three links). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first, then fast-forwarded the exact tested source to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Combined 3-blog runtime source: PR #6 (`df8ea27` + `dcc4f42` → `10a5cad`) plus two additional SEO guides (`1f6b169`) and refreshed 37-page discovery baseline `f0856fafb44e7c2ff30f5f3df981e8c7ac391cb2`, promoted identically to `uat` and `main`. |
| New public SEO/AEO guides | Expanded the public indexable site from **34 → 37 pages** (`43` prerendered routes, `22` blog guides, `0` orphans): (1) `/blogs/basketball-coaching-sarjapur-road-chandapura-bangalore/` (`806` words, `5` FAQs, `7` contextual incoming links), (2) `/blogs/kids-football-kit-and-boots-guide-bangalore/` (`900` words, `5` FAQs, `4` contextual incoming links), and (3) `/blogs/evening-and-weekend-sports-classes-bangalore/` (`856` words, `5` FAQs, `5` contextual incoming links). Added permanent `308` trailing-slash redirects in `vercel.json`, bidirectional contextual links across `local-pages.js`, `community-guides.js`, `articles.js` and `query-universe-guides.js`, updated `tests/seo.test.js` & `tests/discovery.test.js`, and refreshed `deployment/discovery-baseline.json`. |
| Automated checks | **482 / 482 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and both UAT (`37` public / `0` indexable) and Production (`37` public / `37` indexable) builds passed with `0` orphans and `0` Prod-vs-UAT contentHash/lastmod diffs. |
| UAT deployment | Vercel `letsaimit` deployment `33uT9A4WHTN8yfCcrjvJgWJAAF3y` (`success`, `2026-11-29T18:17:50Z`) from `f0856fafb44e7c2ff30f5f3df981e8c7ac391cb2`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `noindex, follow`, self-canonicals, `Article` + `FAQPage` (5 FAQs each) JSON-LD, and `308` redirects across all 3 new URLs; UAT `/sitemap.xml` (`0` URLs), `/.well-known/ai-catalog.json` (`37` pages, `anyIndexable: false`), and compiled JS (`/assets/index-Bu7DGe7P.js`) targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `7E5sjDqtpZZesiZHzNRUfgqDyNiT` (`success`, `2026-11-29T18:21:54Z`) from exact tested source `f0856fafb44e7c2ff30f5f3df981e8c7ac391cb2`, live on `https://letsaimit.com`. Verified HTTP `200`, `index, follow, max-image-preview:large`, self-canonicals, JSON-LD, Markdown mirrors (`200 OK`), and `308` redirects on all 3 new guides; verified `/sitemap.xml` (`37` URLs, all 3 present), `/llms.txt` (all 3 present), `/.well-known/ai-catalog.json` (`37` pages), `/robots.txt` (`Sitemap:` present), HTTP `200` for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot` and `GPTBot`, and compiled JS (`/assets/index-BPLdBTDe.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`). |
| Post-deploy discovery receipts | `npm run index:submit` (`scripts/force-index.py --submit`) passed live verification on all `37` production URLs (`liveVerified: true`) and **IndexNow accepted `7/7` changed URLs** (`30` unchanged, `pending: 0`). Google Search Console UI resubmission (`sitemap.xml` + 3-URL priority crawl request) timed out waiting on Chrome's `"Allow remote debugging?"` approval dialog and remains **pending** user approval in Chrome (no bypass attempted); `sitemap.xml` is live on production for organic Googlebot discovery. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email, or billing changes. |

## 30 November 2026 — Fees/Free-Trial & Warm-Up/Injury-Prevention SEO Guides (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"2 blog aur publish krr do and prod and uat dono pe deploy krr do acche se"`). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first via PR #7 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/7`), then promoted identically to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `7123365` + refreshed 39-page discovery baseline `eb0ed19`, merged via PR #7 into `uat` and fast-forwarded into `main` at `7120a19798f86c9a7cba8d7fd3bd5631995b82d9`. |
| Content, discovery & test-stability changes | Expanded the public indexable site from **37 → 39 pages** (`45` prerendered routes, `24` blog guides, `0` orphans): (1) `/blogs/football-coaching-fees-and-free-trial-bangalore/` (`823` words, `5` FAQs, `5` contextual incoming links — transparent fee-comparison checklist, free trial process, no auto-debit, links to `/terms/` and `/refunds/`), and (2) `/blogs/warm-up-and-injury-prevention-kids-football-bangalore/` (`826` words, `5` FAQs, `4` contextual incoming links — dynamic warm-up phases, Bengaluru heat/monsoon hydration & footwear safety, Coach Dhiraj Safe Soccer Cleared reference, honest medical disclaimer). Added bidirectional links in `local-pages.js`, `choosing-guides.js` and `query-universe-guides.js`, permanent `308` redirects in `vercel.json`, refreshed `deployment/discovery-baseline.json`, and updated `tests/seo.test.js` & `tests/discovery.test.js`. Also fixed a last-day-of-month fixture collision in `tests/customBillingDatabase.test.js` (clamping `day` to at least 2 days before month-end so the `tomorrow` recovery subtest cannot seed `calendar.next` or trigger the month-end summary ahead of the dedicated month-end subtest on the 30th/31st; zero production SQL or runtime changes). |
| Automated checks | **482 / 482 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and both UAT (`39` public / `0` indexable) and Production (`39` public / `39` indexable) builds passed with `0` orphans and `0` Prod-vs-UAT contentHash/lastmod diffs. |
| UAT deployment | Vercel `letsaimit` deployment `GGKmr9QRMzHmtTJUWesQY3ZTSJCm` (`success`, `2026-11-30T17:24:04Z`) from `7120a19798f86c9a7cba8d7fd3bd5631995b82d9`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `noindex, follow`, self-canonicals, `Article` + `FAQPage` (5 FAQs each) JSON-LD, and `308` redirects on both new URLs; UAT `/sitemap.xml` (`0` URLs), `/.well-known/ai-catalog.json` (`39` pages, `anyIndexable: false`), and compiled JS (`/assets/index-0sR1ISuy.js`) targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `Bhu6RG1a6mym5wFhiC7FxuBFd6gC` (`success`, `2026-11-30T17:25:54Z`) from exact tested source `7120a19798f86c9a7cba8d7fd3bd5631995b82d9`, live on `https://letsaimit.com`. Verified HTTP `200`, `index, follow, max-image-preview:large`, self-canonicals, JSON-LD, Markdown mirrors (`200 OK`), and `308` redirects on both new guides; verified `/sitemap.xml` (`39` URLs, both present), `/llms.txt` (both present), `/.well-known/ai-catalog.json` (`39` pages), `/robots.txt` (`Sitemap:` present), HTTP `200` for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot` and `GPTBot`, and compiled JS (`/assets/index-CGvj24MF.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`). |
| Post-deploy discovery receipts | `npm run index:submit` (`scripts/force-index.py --submit`) verified all `39` live production URLs (`liveVerified: true`) and **IndexNow accepted `4/4` changed URLs** (`35` unchanged, `pending: 0`). Scripted Google API token remains unconfigured; Search Console UI priority-crawl requests for the 5 newly published URLs (`29–30 Nov`) remain pending Chrome remote-debugging approval or manual submission. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email, or billing changes. |

## 1 December 2026 — Girls' Basketball & Kids' Football Passing/First-Touch SEO Guides (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"2 blog aur publish krr do and prod and uat dono pe deploy krr do acche se"`). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first via PR #8 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/8`), then promoted identically to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `af5dfff` + refreshed 41-page discovery baseline `4ba7f33`, merged via PR #8 into `uat` and fast-forwarded into `main` at `57eff3673727c9c86a6f2bfbbdc328fd282e3df9`. |
| Content & discovery changes | Expanded the public indexable site from **39 → 41 pages** (`47` prerendered routes, `26` blog guides, `0` orphans): (1) `/blogs/girls-basketball-coaching-bangalore/` (`817` words, `5` FAQs, `3` contextual incoming links — inclusive mixed community basketball for girls and boys aged 5–14 at Nambiar Ellegenza and Nambiar Bellezea, transparent basketball-instructor & batch-mix notes, parent checklist table), and (2) `/blogs/kids-football-passing-and-first-touch-drills/` (`870` words, `5` FAQs, `3` contextual incoming links — 3 passing/receiving fundamentals, 5 safe low-space drills for ages 5–14 in Bangalore play spaces, youth ball-size guidance). Added bidirectional links in `local-pages.js` (`/bengaluru/`, `/bengaluru/football-coaching/`, `/bengaluru/basketball-coaching/`), permanent `308` redirects in `vercel.json`, refreshed `deployment/discovery-baseline.json`, and updated `tests/seo.test.js` & `tests/discovery.test.js`. |
| Automated checks | **482 / 482 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and both UAT (`41` public / `0` indexable) and Production (`41` public / `41` indexable) builds passed with `0` orphans and `0` Prod-vs-UAT contentHash/lastmod diffs. |
| UAT deployment | Vercel `letsaimit` deployment `HowMNE2bc7F3otT4JPyWRY5VkmRV` (`success`, `2026-12-01T14:01:04Z`) from `57eff3673727c9c86a6f2bfbbdc328fd282e3df9`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `noindex, follow`, self-canonicals, `Article` + `FAQPage` (5 FAQs each) JSON-LD, and `308` redirects on both new URLs; UAT `/sitemap.xml` (`0` URLs), `/.well-known/ai-catalog.json` (`41` pages, `anyIndexable: false`), and compiled JS (`/assets/index-BfTi7U3M.js`) targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `HDxbEk5M6qLrLBgSvW816NKySU6j` (`success`, `2026-12-01T14:03:46Z`) from exact tested source `57eff3673727c9c86a6f2bfbbdc328fd282e3df9`, live on `https://letsaimit.com`. Verified HTTP `200`, `index, follow, max-image-preview:large`, self-canonicals, JSON-LD, Markdown mirrors (`200 OK`), and `308` redirects on both new guides; verified `/sitemap.xml` (`41` URLs, both present), `/llms.txt` (both present), `/.well-known/ai-catalog.json` (`41` pages), `/robots.txt` (`Sitemap:` present), HTTP `200` for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot` and `GPTBot`, and compiled JS (`/assets/index-B-I0nGEm.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`). |
| Post-deploy discovery receipts | `npm run index:submit` (`scripts/force-index.py --submit`) verified all `41` live production URLs (`liveVerified: true`) and **IndexNow accepted `3/3` changed URLs** (`38` unchanged, `pending: 0`). Scripted Google API token remains unconfigured; Search Console UI sitemap resubmission & priority crawl requests for the 7 newly published URLs (`29 Nov – 1 Dec`) remain pending Chrome remote-debugging approval or manual submission. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email, or billing changes. |


## 3 December 2026 — Football Positions & Basketball Shooting Guides (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target and source | User explicitly requested two more blogs, UAT + production, SEO/discovery submissions, FAQs and at least 1,024 query targets per guide. Implementation `31527b1` and reviewed discovery baseline `b021b9ad0284e12e9276c43d193ff5d45b08f3e2` were tested on UAT, then fast-forwarded identically into `main`. Sanitized evidence: [release record](../deployment/release-evidence/2026-12-03-two-guides.json). |
| Published content | **41 → 43 public pages**, **28 blog guides**, 49 prerendered routes, zero orphans. `/blogs/football-positions-for-kids-small-sided-games-bangalore/` (2,606 structured words) and `/blogs/basketball-shooting-drills-for-kids-bangalore/` (2,594) each contain 16 sections, 16 visible FAQs, 32 unique answer anchors and 4 contextual incoming links. Actual author is **LetsAimIt team**. Football uses existing community photographs; basketball uses explicitly captioned editorial illustrations. Both feature in the blog hub. [Primary source notes](2026-12-03-blog-sources.md). |
| Query coverage and measurement | [Query plan](blog-query-targets-2026-12-03.md) and CSV/JSON map **2,048 unique editorial phrase variants, 1,024 per guide**, from **32 real answer intents × 32 supported age/location contexts per guide**. These are not 1,024 independent intents, measured popular keywords or guaranteed rankings. Seven real Semrush India seed rows are recorded separately in `docs/dec03-blog-keyword-research.json`; volume is not extrapolated to generated variants. Numeric Google positions remain unmeasured. |
| Automated and live checks | **490/490 Node tests**, **13/13 Python indexing tests**, **68/68 assets** (20,506,971 bytes), both target builds and unchanged backend inventory passed. Full live checker: **3,889 passed / 0 failed on each target**, 94 public GETs each, all 43 public pages, 30 image URLs, 2,048 mapped answer fragments, redirects, real 404, discovery endpoints, graph connections, metadata and target backend routing. UA compatibility GETs are simulated and do not prove a crawler visited. All 43 tested content hashes and lastmod values match across targets; 5 materially changed pages, 38 unchanged. |
| Mobile and navigation | Chrome verified both UAT guides at 390×844: document width 390, one H1, 16 FAQs, loaded images, Plus Jakarta Sans, functioning FAQ and hub link. Desktop section navigation reached `#defender-role` with ~110px heading clearance; zero console errors. Production football guide independently checked at 390px with no horizontal overflow. Screenshots are kept in ignored local evidence storage. |
| UAT application deployment | Vercel **`dpl_5t1D5Lb5ftrqRm9rvAAbfGyr6cg6`**, READY, `letsaimit-fz80pt7in-ankit-kumar-singhs-projects-390074cd.vercel.app`, source `b021b9ad0284e12e9276c43d193ff5d45b08f3e2`, alias `uat.letsaimit.com`. All public pages deliberately `noindex, follow`; sitemap has zero URLs. Compiled routing targets UAT backend `nlgfcmywgwibvmbsgkox` only. |
| Production application deployment | Vercel **`dpl_EuUWCuTVAKawoo7Qh1R1rNfLHrHP`**, READY, `letsaimit-4avkky4kc-ankit-kumar-singhs-projects-390074cd.vercel.app`, exact same source, alias `letsaimit.com`. All 43 public pages return 200 with production canonicals and indexability; sitemap, Markdown mirrors, llms endpoints and catalog include the new guides. Compiled routing targets production backend `ktsrkjfysdqxangssrbf` only. |
| IndexNow and Google submission receipts | Production submit script verified all 43 pages; **IndexNow accepted 5 changed URLs**, 38 unchanged, zero pending. Scripted Google OAuth token is absent and all ordinary pages are ineligible for the restricted JobPosting/live-stream Indexing API. Separately, owner Search Console UI accepted the **43-URL sitemap resubmission** (`Sitemap submitted successfully`; UI discovered-pages count still **41** at observation) and **both new-blog priority requests** (`Indexing requested`). Initial URL Inspection for each new guide was **not indexed / URL is unknown to Google**. Submission acceptance does not establish subsequent inclusion or ranking. |
| Observed Google visibility | Two personalised signed-in sample queries only, with Bangalore in the query but no constrained Bengaluru device location: football positions query showed no LetsAimIt link in the loaded results; basketball shooting query showed the **existing** `/bengaluru/basketball-coaching/` service page. Neither new blog was observed. No numeric rank, universal position, separate AI citation or 2,048-query search audit is claimed. |
| Backend and remaining external work | Backend artifact digest remains `b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e` (19 migrations / 5 functions). No database, OAuth, secret, Gmail sender or payment changes. Google controls post-submission crawl/index decisions; new-blog inclusion and ranks remain unverified. This release makes no new claim about the previously pending on-site Google Business Profile video verification. |

## 4 December 2026 — Bengaluru Gratitude Post & Three Bangalore SEO/AEO/GEO Guides (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"post 4 more blogs ... gratitude post bna do ... and seo aeo geo sbb index krr ke ... index krr do ... sbb me dhiraj sir ke bare me and unka contact smje acche se kro"`). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first via PR #9 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/9`), then promoted identically to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `2e76bb1` + refreshed 47-page discovery baseline `e1e20e5`, merged via PR #9 into `uat` and fast-forwarded into `main` at `9e3ad4f6ee8be49227a93e591e413e7e1b92da6e`. |
| Content, Coach Dhiraj contact & AEO/GEO changes | Expanded the public indexable site from **43 → 47 pages** (`53` prerendered routes, `32` blog guides, `0` orphans) via `src/features/blog/guides/dec04-community-guides.js` — each guide featuring Founder Coach Dhiraj Mishra's verified background (former Head Coach, Frisco Soccer Association, Texas; U.S. Soccer 4v4, 9v9, 11v11 & Safe Soccer Cleared), direct public contact channels (`+91 88688 86074`, WhatsApp `wa.me/918868886074`, `/coach/`, `/programme/`, LinkedIn, Instagram), a semantic HTML table, and **8 deep-linked anchored FAQs** (`32` new `#faq-*` SSR & `FAQPage` JSON-LD anchors): (1) `/blogs/thank-you-bengaluru-sports-parents-gratitude/` (`1,084` words, `5` incoming links), (2) `/blogs/winter-and-holiday-football-camps-bangalore/` (`984` words, `4` incoming links), (3) `/blogs/kids-football-coaching-electronic-city-dommasandra-bangalore/` (`940` words, `4` incoming links), and (4) `/blogs/screen-free-kids-sports-confidence-bangalore/` (`941` words, `4` incoming links). Added contextual links in `local-pages.js`, tracked `dec04-community-guides.js` in `scripts/discovery.mjs`, added 4 permanent `308` redirects in `vercel.json`, refreshed `deployment/discovery-baseline.json`, and updated `tests/seo.test.js` & `tests/discovery.test.js`. |
| Automated checks | **490 / 490 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and both UAT (`47` public / `0` indexable) and Production (`47` public / `47` indexable) builds passed with `0` orphans and `0` Prod-vs-UAT contentHash/lastmod diffs. |
| UAT deployment | Vercel `letsaimit` deployment `QudWYxWDE2TbwavB6zDRdkznCTpS` (`success`, `2026-12-04T15:26:17Z`) from `9e3ad4f6ee8be49227a93e591e413e7e1b92da6e`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `noindex, follow`, self-canonicals, `Article` + `FAQPage` (`8` FAQs each), Coach Dhiraj & `+91 88688 86074`, and `308` redirects on all 4 new URLs; UAT `/sitemap.xml` (`0` URLs), `/.well-known/ai-catalog.json` (`47` pages, `anyIndexable: false`), and compiled JS (`/assets/index-BVuJG3Ja.js`) targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `C33ZJqUqsLXkjMfX4SLXNDM3QHci` (`success`, `2026-12-04T15:28:57Z`) from exact tested source `9e3ad4f6ee8be49227a93e591e413e7e1b92da6e`, live on `https://letsaimit.com`. Verified HTTP `200`, `index, follow, max-image-preview:large`, self-canonicals, JSON-LD, Coach Dhiraj & `+91 88688 86074`, Markdown mirrors (`200 OK`), and `308` redirects on all 4 new guides; verified `/sitemap.xml` (`47` URLs, all 4 present), `/llms.txt` (all 4 present), `/.well-known/ai-catalog.json` (`47` pages), `/robots.txt` (`Sitemap:` present), HTTP `200` for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot` and `GPTBot`, and compiled JS (`/assets/index-CQD0BGlf.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`). |
| Post-deploy discovery & email digest status | `npm run index:submit` (`scripts/force-index.py --submit`) verified all `47` live production URLs (`liveVerified: true`); after one transient HTTP `503`, retry succeeded with **IndexNow accepting `5/5` changed URLs** (`42` unchanged, `pending: 0`). Scripted Google OAuth token remains absent; Google Search Console UI resubmission for the 47-URL sitemap & 4 new URLs remains pending Chrome remote-debugging approval or manual submission. Rendered the 4 December 32-guide React Email digest locally in untracked `emails/out/library-digest.html` (`83,503` bytes, all clipping/spacing/link checks passed) and saved a Gmail preview draft (`r-117104524289434245` in `ankit@hushh.ai`) — **no outbound email sent** pending explicit recipient/audience confirmation. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or billing changes. |

## 10 December 2026 — Modal Auto-Close Lifecycle, Select Dropdown Fix & Project Skill (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"merge and deploy uat and prod both"`). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first via PR #12 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/12`), then fast-forwarded the exact tested source to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `8b14880`, merged via PR #12 into `uat` and fast-forwarded identically into `main` at `f6a7a9ba6aa9a2a0910ff23a1a822721d4a790c4`. |
| Modal lifecycle, UI & governance changes | Enforced automatic modal/drawer closure, draft/state reset, and non-blocking post-close status notices across all action modals: (1) `src/components/ContactDialog.jsx` + `src/features/registration/RegistrationNotice.jsx` (Society enquiry modal resets draft/step/consent, calls synchronous `dialog.close()` + `onClose()`, and emits a post-close toast with safe `wa.me` link; Trial modal closes synchronously before `onClose()`); (2) `src/features/admin/RequestDetail.jsx` + `src/features/admin/ReviewDecision.jsx` (admin drawer closes automatically after confirmed follow-up save or confirmed Accept/Decline review while surfacing `AdminPage`'s toast); (3) `src/features/account/DeleteAccountPanel.jsx` (closes confirmation `<dialog>` immediately upon confirmed deletion receipt); (4) `src/styles/site.css` (added `-webkit-appearance: none`, `background-image: none`, and `.fm-select-wrap select::picker-icon { display: none; }` to fix duplicate native `<select>` dropdown arrows); (5) added project-local skill `.agents/skills/modal-lifecycle/SKILL.md`, linked it in `AGENTS.md`, and added regression tests in `tests/modalLifecycle.test.js`. |
| Automated checks | **493 / 493 Node tests** (including 3 new modal-lifecycle tests), **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and full client + SSR + 53-route prerender build (`47` public pages, `0` orphans) passed locally before release. |
| UAT deployment | Vercel `letsaimit` deployment `DLMUSV6zsLVnuiEdD8n4XhTnv36j` (`success`, `2026-12-10T13:17:32Z`) from `f6a7a9ba6aa9a2a0910ff23a1a822721d4a790c4`, live on `https://uat.letsaimit.com`. Verified HTTP `200` and `x-robots-tag: noindex, nofollow` on `/`, `/register/`, `/societies/`, `/admin/`; compiled JS (`/assets/index-DdF2P7aZ.js`) targets UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`, `has_society_toast: true`); CSS (`/assets/index-CnkPgVA5.css`) verified with `picker-icon` rule. |
| Production deployment | Vercel `letsaimit` deployment `HXMf3dGXGUYQWyyRZH5rN67jWqwg` (`success`, `2026-12-10T13:20:31Z`) from exact tested source `f6a7a9ba6aa9a2a0910ff23a1a822721d4a790c4`, live on `https://letsaimit.com`. Verified HTTP `200`, `index, follow, max-image-preview:large` on `/` and `/societies/`, `x-robots-tag: noindex, nofollow` on `/register/` and `/admin/`, `/sitemap.xml` (`47` URLs), compiled JS (`/assets/index-oQfXJyeN.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`, `has_society_toast: true`), and CSS (`/assets/index-CnkPgVA5.css`) with `picker-icon` rule. |
| Backend & verification boundary | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. No live production lead, trial, email, or payment was submitted during verification. |

## 11 December 2026 — Unified Post-Hero Home Page Typography Schema (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction to unify all Home page sections after the Hero (leaving Home Hero untouched) onto one consistent tokenized font schema, then deploy to both **UAT** (`uat` → `https://uat.letsaimit.com`) and **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `8554539`, merged via PR #13 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/13`) into `uat` and fast-forwarded identically into `main` at `8720ad70b7717229de544c600ab02fc8416dc4c5`. |
| Home post-hero typography changes | Left `.home-hero` completely untouched. Standardized all post-hero Home sections onto shared Plus Jakarta Sans `--type-*` / `--line-*` tokens: (1) unified section sub-headers (`.facts-intro p`, `.section-aside p`, `.home-coach-copy p`) to `--type-intro` / `--line-intro` (`18/28 w400`) in `src/styles/site.css`; (2) removed lone `w500` drift on `.fact-label` / `.fact-city` (now `w600` matching bold emphasis/author names); (3) unified `.coach-feature-chip`, `.moment-chip figcaption > span`, `.facts-mobile-activities span`, and `.related-pages > p` (`src/components/related-pages.css`) onto `--type-label` / `--line-label` (`14/20 w600`), with mobile `≤440px` activity pills using `--type-legal` / `--line-legal` (`12/18 w600`, eliminating `12/26` ratio bug); (4) tokenized all 18 hardcoded font declarations in `src/features/stories/parent-stories.css` (including replacing hardcoded `64px` `.ps-quote-mark` with responsive `--type-quote` `48px` desktop / `28px` mobile); (5) added automated guardrail `tests/homeTypography.test.js`. |
| Automated checks | **494 / 494 Node tests** (including new `tests/homeTypography.test.js`), **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and full client + SSR + 53-route prerender build (`47` public pages, `0` orphans) passed locally before release. |
| UAT deployment | Vercel `letsaimit` deployment `41xpPSyhRDmzGokyp8oDuo6g7RZs` (`success`, `2026-12-11T09:40:19Z`) from `8720ad70b7717229de544c600ab02fc8416dc4c5`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `x-robots-tag: noindex, nofollow`, compiled JS (`/assets/index-khh47EGz.js`) targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`), and CSS (`/assets/index-Ds5zGQrj.css`) with unified intro & tokenized related-pages rules. |
| Production deployment | Vercel `letsaimit` deployment `4XgZeXeEURPZZVoaPWCRBXyL9Jvv` (`success`, `2026-12-11T09:43:16Z`) from exact tested source `8720ad70b7717229de544c600ab02fc8416dc4c5`, live on `https://letsaimit.com`. Verified HTTP `200`, compiled JS (`/assets/index-2kK-_2qq.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`), CSS (`/assets/index-Ds5zGQrj.css`), and live Chrome `getComputedStyle` verification across all post-hero Home sections at Desktop (`1440×900`) and Mobile (`390×844`) with `0px` horizontal overflow. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. |

## 11 December 2026 — Unified Sign-In & All Modals/Dialogs Typography Schema (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"Now, let's go with the sign-in and all the modals that are coming up. Keep one consistent font. The font schema should match strictly. Then deploy to prod and UAT."`). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) first via PR #14 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/14`), then fast-forwarded identically into **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `5b9619e`, merged via PR #14 into `uat` and fast-forwarded identically into `main` at `b1c2ebd2c66b407ede9219dd4985b5883520ba37`. |
| Sign-In & modal typography changes | Enforced one font family (`Plus Jakarta Sans` via `var(--font-body)` / `var(--font-display)`), weights strictly `400`/`600`/`700`, minimum `12px` (`--type-legal`), and zero hardcoded `px`/`rem` font sizes across Sign-In and all 9 `<dialog>` components: (1) `src/styles/sign-in.css` & `src/components/profile-avatar.css` (deleted broken `@font-face "Google Sans"` and switched `.signin-google` from `"Google Sans"/Arial w500` to `var(--font-body) --type-action/--line-action w600`; tokenized `.signin-content h1` to `--type-h2/--line-h2 w700`, tabs to `--type-action`/`--type-nav w600`, description to `--type-body`, status/account to `--type-caption`, legal/help to `--type-legal`, text buttons & back-to-home to `--type-nav w600`, signed-in avatar details to `--type-label`/`--type-legal`); (2) `src/features/registration/registration.css` & `src/styles/site-updates.css` (removed `11px`, `13px`, `22px`, and `w650` overrides inside Trial/Society/Register modals, billing disclosures, consent/error/success panels, analytics banner, and post-close notices); (3) `src/features/account/account-deletion.css` (tokenized `.account-delete-dialog`, panel, buttons, and notice — removed `11px`, `17px`, `w500`); (4) `src/features/billing/billing.css` (tokenized `.billing-dialog` headings, invoice amount, facts, fee input, buttons, badges, and notes — removed `11px`, `13px`, `26px`, `w500`); (5) `src/features/parent/parent-tracker.css` (tokenized `.parent-feedback-dialog` drawer); (6) `src/features/admin/admin.css` & `src/features/admin/request-detail.css` (tokenized `.adm-dialog` including removing `10px` note and all 27 hardcoded font declarations + `w500` in `.adm-drawer`); (7) `src/styles/site.css` (explicit `font-family: var(--font-body)` on `.contact-dialog`, `.media-dialog`, `.photo-gallery-dialog`); (8) updated `.agents/skills/modal-lifecycle/SKILL.md` with mandatory typography rules and added automated regression test `tests/signInAndModalsTypography.test.js`. |
| Automated checks | **495 / 495 Node tests** (including new `tests/signInAndModalsTypography.test.js`), **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and full client + SSR + 53-route prerender build (`47` public pages, `0` orphans) passed locally before release. |
| UAT deployment | Vercel `letsaimit` deployment `C19t4Dn2is7kCLQC66k6vK6HuGK8` (`success`, `2026-12-11T11:58:29Z`) from `b1c2ebd2c66b407ede9219dd4985b5883520ba37`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `x-robots-tag: noindex, nofollow` on `/`, `/sign-in/`, `/parent/`, compiled CSS `/assets/index-C3QKRAYN.css` (`243,267` bytes, `has_google_sans: false`, `has_signin_token: true`), and compiled JS `/assets/index-31pVgJld.js` targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`). |
| Production deployment | Vercel `letsaimit` deployment `FmEeNrDJczDMEtJ9pGcPD3JBKE17` (`success`, `2026-12-11T12:01:16Z`) from exact tested source `b1c2ebd2c66b407ede9219dd4985b5883520ba37`, live on `https://letsaimit.com`. Verified HTTP `200` on `/`, `/sign-in/`, `/parent/`, `/societies/`, `/bengaluru/football-coaching/`, compiled CSS `/assets/index-C3QKRAYN.css` (`has_google_sans: false`), compiled JS `/assets/index-DJzYJLnq.js` targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`), and live Chrome `getComputedStyle` verification across `/sign-in/` (1440×900 & 390×844), `/parent/` (390×844), Free Trial modal, Society modal (1440 & 390), Photo Gallery modal, and Parent Stories modal confirming ONLY `Plus Jakarta Sans` loaded, weights strictly `400`/`600`/`700`, `0` sub-`12px` elements, and `0px` horizontal overflow. Authenticated admin/parent dashboard modals (`adm-drawer`, `adm-dialog`, `billing-dialog`, `parent-feedback-dialog`, `account-delete-dialog`) are verified by source/CSS compilation and automated tests (not interactively opened in live production without signing in). |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. No live form submission, login, email, or payment was triggered. |

## 11 December 2026 — Unified For Schools & Events Pages Typography Schema (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction to deploy and take ownership of the next two pages while keeping font consistency non-disruptive across both **UAT** (`uat` → `https://uat.letsaimit.com`) and **Production** (`main` → `https://letsaimit.com`). Selected the two highest-inconsistency public pages: **For Schools (`/schools/`)** and **Events (`/events/`)**. |
| Tested application source | Implementation `3ccf6f7`, merged via PR #15 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/15`) into `uat` and fast-forwarded identically into `main` at `d2024c59cf99aa6072889f72a5dbdc63f0e45ff8`. |
| Schools & Events typography changes | Eliminated **91 hardcoded font sizes**, **6 banned `w500` weights**, and all sub-`12px` mobile text across `src/features/schools/schools.css` (49 hardcoded sizes + 3 `w500`) and `src/features/events/events.css` (42 hardcoded sizes + 3 `w500`) while keeping section grids, spacing, and visual hierarchy non-disruptive: (1) mapped Hero H1s (`.sk-hero-title`, `.ev-title`) to `--type-h1`/`--line-h1 w800`, section H2s to `--type-h2`/`--line-h2 w700`, card/step/event/format H3s to `--type-h3`/`--line-h3 w600`, and `.ev-date-day` to `--type-metric`/`--line-metric w600`; (2) unified all section intros/sub-headers (previously scattered across `16px`/`17px`/`18px`/`19px`/`21px`) to `--type-intro`/`--line-intro` (`18/28 w400`), body & inputs to `--type-body`, CTAs/links to `--type-action` (`16/24 w600`, removing `w500`/`15px`), eyebrows/labels/facts/numbers to `--type-label` (`14/20 w600`), captions/notes/errors to `--type-caption` (`14/21 w400`), and legal/fine-print/mobile pills to `--type-legal` (`12/18`, eliminating `11px`); (3) removed redundant manual media-query font overrides (`-150` lines of drift); (4) added automated guardrail `tests/schoolsAndEventsTypography.test.js`. |
| Automated checks | **496 / 496 Node tests** (including new `tests/schoolsAndEventsTypography.test.js`), **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and full client + SSR + 53-route prerender build (`47` public pages, `0` orphans) passed locally before release. |
| UAT deployment & Chrome check | Vercel `letsaimit` deployment `DDn4ejxbujLcBh76UpMkRturRmc8` (`success`, `2026-12-11T12:14:18Z`) from `d2024c59cf99aa6072889f72a5dbdc63f0e45ff8`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `x-robots-tag: noindex, nofollow`, compiled CSS `/assets/index-4D3_XSOn.css`, compiled JS `/assets/index-pi8uB__S.js` targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only (`has_prod_ref: false`), and live Chrome Desktop (`1440×900`) & Mobile (`390×844`) layout/clearance verification on `/schools/` and `/events/` confirming `0px` horizontal overflow, clean hero clearances, 100% `Plus Jakarta Sans`, zero `w500`/`w650`/`w750`, and zero sub-`12px` text before promoting to Production. |
| Production deployment & Chrome check | Vercel `letsaimit` deployment `B8eQRteWXgxU69wnxqRNNv7bPKj9` (`success`, `2026-12-11T12:18:42Z`) from exact tested source `d2024c59cf99aa6072889f72a5dbdc63f0e45ff8`, live on `https://letsaimit.com`. Verified HTTP `200`, compiled CSS `/assets/index-4D3_XSOn.css` (`242,661` bytes, `has_google_sans: false`), compiled JS `/assets/index-BqTEg1h1.js` targeting Production Supabase `ktsrkjfysdqxangssrbf` only (`has_uat_ref: false`), and live Chrome `getComputedStyle` verification on `https://letsaimit.com/schools/` and `https://letsaimit.com/events/` confirming ONLY `Plus Jakarta Sans` loaded, allowed weights strictly `400`/`600`/`700`/`800`, zero sub-`12px` text, and `0px` horizontal overflow. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. No live form submission, email, or payment was triggered. |

## 11 December 2026 — Unified Blogs, Bengaluru Locations & YouTubeShortCard Typography Schema (UAT & Production)

| Boundary | Evidence |
| --- | --- |
| Authorized target | Explicit user instruction (`"go for next pages"`). Took ownership of the next two highest-inconsistency public page groups — **Blogs (`/blogs/` + all 32 articles)** and **Bengaluru Location Pages (`/bengaluru/*`)**, plus the shared **YouTubeShortCard** embedded in both — and deployed identically to **UAT** (`uat` → `https://uat.letsaimit.com`) first via PR #16 (`https://github.com/ankitkumarsingh1702/letsaimit/pull/16`), then fast-forwarded to **Production** (`main` → `https://letsaimit.com`). |
| Tested application source | Implementation `d36c321`, merged via PR #16 into `uat` and fast-forwarded identically into `main` at `9c4a605d2cf5c8bcde37f4384dcaaf856b2f8c23`. |
| Blogs, Locations & Video Card typography changes | Added two responsive editorial heading tokens to `src/styles/site.css` (`--type-editorial-h1` / `--line-editorial-h1`: `44/50` → `36/42` → `28/36`; `--type-editorial-h2` / `--line-editorial-h2`: `28/36` → `24/32`) so long-form reading hierarchy stays non-disruptive without altering Home/Sign-In/Modals/Schools/Events. Eliminated **77 hardcoded font sizes**, **19 banned `w500`/`w650`/`w750` weights**, and all sub-`12px` text across `src/features/blog/blogs.css` (37 hardcoded sizes, 13 banned weights), `src/features/locations/locations.css` (32 hardcoded sizes, 6 banned weights), and `src/components/youtube-short-card.css` (8 hardcoded sizes + 1 shorthand, including `11px` badge). Added automated guardrail `tests/blogsAndLocationsTypography.test.js`. |
| Automated checks | **497 / 497 Node tests** (including new `tests/blogsAndLocationsTypography.test.js`), **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), and full client + SSR + 53-route prerender build (`47` public pages, `0` orphans) passed locally before release. |
| UAT deployment & Chrome check | Vercel `letsaimit` deployment `B7UJrPnZguSntbsxTHEnqQBskQTj` (`success`, `2026-12-11T13:28:19Z`) from `9c4a605d2cf5c8bcde37f4384dcaaf856b2f8c23`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `x-robots-tag: noindex, nofollow`, CSS `/assets/index-DgR-hUX1.css`, JS `/assets/index-C3N0HEsE.js` (UAT Supabase `nlgfcmywgwibvmbsgkox` only), and live Chrome Desktop (`1440×900`) & Mobile (`390×844`) checks on `/blogs/`, `/blogs/thank-you-bengaluru-sports-parents-gratitude/`, and `/bengaluru/football-coaching/` (with `YouTubeShortCard`): `0px` horizontal overflow, `0px` author-pill overflow, ONLY `Plus Jakarta Sans`, weights strictly `400`/`600`/`700`, zero sub-`12px` text. |
| Production deployment & Chrome check | Vercel `letsaimit` deployment `6EidEX488mg3zoK3zHctPCohYtyL` (`success`, `2026-12-11T13:31:34Z`) from exact tested source `9c4a605d2cf5c8bcde37f4384dcaaf856b2f8c23`, live on `https://letsaimit.com`. Verified HTTP `200`, CSS `/assets/index-DgR-hUX1.css` (`245,097` bytes, `has_editorial_token: true`, `has_google_sans: false`), JS `/assets/index-DWvm_EfZ.js` (Production Supabase `ktsrkjfysdqxangssrbf` only), and live Chrome computed-style checks on `/blogs/` and `/bengaluru/football-coaching/` confirming ONLY `Plus Jakarta Sans`, weights strictly `400`/`600`/`700`, zero sub-`12px` text, and `0px` overflow. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b6910b43f2c44804fb29eb24bded39f505710eab21e3e6fc39d5fcab8a582b1e`; 19 migrations, 5 functions). No database, OAuth, secret, email sender, or payment changes. No live form submission, email, or payment was triggered. |


## 11 December 2026 — Website audit remediation (UAT → Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorization and source | User explicitly requested every report issue fixed, UAT verification first, then production. Implementation `b5be8d4`, reviewed feature head `7d13899eb30f8a36a7dc8416e22482184b190b87`, merged through [PR #17](https://github.com/ankitkumarsingh1702/letsaimit/pull/17) to UAT and fast-forwarded identically to `main` at **`4ac3c4b48ee7958c65ea02eeb5d5b56a5c9f4996`**. [Repair map and repeatable checks](AUDIT-REMEDIATION.md); [sanitized release record](../deployment/release-evidence/2026-12-11-audit-remediation.json). |
| Registration and modal contract | Explicit guardian consent + “Continue with Google and send” creates one bounded, expiring, tab-only send intent. A matching verified callback sends that request once; generic/failed/unrelated sign-in cannot authorize it. Ordinary drafts survive refresh without consent. Confirmed receipt closes/reset/notifies; errors retain answers; pending trial/society saves lock dismissal. |
| Account deletion | Operation completion survives its own Auth loss and cannot affect a different/switched-back account. An ambiguous response gets one retained-bearer read-only status recovery, never another irreversible mutation. Failed exhausted cleanup is `stalled`; a renewed explicit confirmation retries the same durable intent. Owner, consent, tombstone and financial-retention boundaries remain. |
| Other repaired findings | Invoice post-save uncertainty freezes/replays the same ID/payload; feedback Load latest fetches the current revision and preserves draft on read failure. Elapsed upcoming-event assertions were replaced with an honest date-pending/general enquiry state. Shared backdrop/notice behavior and bounded worker/scheduler diagnostics are covered. |
| Automated verification | **514/514 Node tests**, **35/35 mounted browser scenarios**, build/prerender, **68 assets**, **13 indexing tests**, focused worker/database checks and Deno entrypoint checking passed. GitHub CI succeeded for feature run `48803569893`, UAT merge run `48804023321`, and production run `48804985259`, including bundled Chromium mounted tests. The browser fixtures use mocked provider operations and block external network. |
| Forward database changes | Applied only `20261211141650_account_deletion_stalled_status.sql` and `20261211142019_worker_diagnostics.sql` in a guarded transaction to **both explicit targets**. All **five** new/replaced SQL bodies match local source hashes; anonymous/authenticated direct execution remains denied. No historical migration replay or invented CLI history. Current source plan has **21 migrations / 5 functions**, digest `fb5960036df29d0e174fece9815cdbe6009adece1a3b83a8bb5623116f9543e0`; the plan itself remains source-only. |
| Runtime artifact readback | Deployed `delete-account`, `admin-notifications`, `billing-worker`, `coaching-worker` from the same tested tree on both targets. All **17 returned runtime/config files** match local source per target; all five compiled runtime bundle hashes match across targets, including unchanged Razorpay intake. Provider download omits local dependency locks; no broader lockfile equivalence claim is made. |
| UAT application | **READY** `dpl_2LhCQ69bbDW6pYqegHApSFsBAGne`, source `4ac3c4b48ee7958c65ea02eeb5d5b56a5c9f4996`, alias [uat.letsaimit.com](https://uat.letsaimit.com). UAT live QA **28/28** desktop/mobile checks passed before production promotion. |
| Production application | Built separately with production configuration from the identical UAT source; **READY** `dpl_J7E18qkAkSTYgTbfPWGxRxoupGSQ`, alias [letsaimit.com](https://letsaimit.com). Production live QA **28/28** desktop/mobile checks passed. No UAT bundle was aliased to production. |
| Real Google and safe deletion UI | Independently verified on both live releases: sign out → existing Google account chooser branded LetsAimIt → target-specific Supabase callback → `/parent/?view=account`. Deletion dialog opened with consent unchecked/destructive action disabled; Cancel closed and restored focus. No actual purge was requested. |
| Public/backend checks | Both targets' 47 public pages return 200 with one H1/title/canonical. Desktop 1440×900/mobile 390×844 controls render without page errors or horizontal overflow. Compiled backend routing remains target-specific. Health returns 200/true (reachability only); invalid delete is 400, no-token workers 401, with correlated request IDs. Both public JWKS endpoints advertise ES256. |
| Preserved configuration | No Google/Gmail credentials, OAuth branding/origins, SMTP transport, dispatch flags, payment activation, webhook routing, memberships or application records were copied/changed by this release. Existing queues/schedules and delivery guarantees remain; no AMP activation. |
| Precise live-journey limits | No live trial/enrolment test record, real account deletion, charge/refund, test email or WhatsApp send. Successful and adverse save/deletion/financial sequences were verified with mounted mocks and local database/handler tests; live login/controls and deployed artifacts were checked separately. This does not claim an actual inbox/payment/purge journey. |

A documentation-only descendant may record this evidence after the application
release. Its runnable source/artifact set is identical to the tested commit above;
that bookkeeping does not replace the deployment and journey evidence recorded here.


## 11 December 2026 — Complete Submission Regression Audit (UAT then Production)

| Boundary | Evidence |
| --- | --- |
| Authorized scope/source | User requested all submission flows audited, tested in Chrome, and deployed to both environments. PR [#18](https://github.com/ankitkumarsingh1702/letsaimit/pull/18), feature head `61d0eb206917676de249311cb021cc576d985ce1`, merged UAT source **`62d328de4acd64fa3c997560f6e5e36f174b9385`**, then exact fast-forward promotion to `main` after UAT live QA. Merge tree equals the tested feature tree. |
| Repairs | Signed-in trial/enrolment retain a bounded actor-bound retry UUID across a lost response and refresh, with exact canonical payload matching and fresh consent; restored enrolment edits preserve actor privacy. School/society submissions use synchronous in-flight locks; confirmed school receipts reset fields/consent. Coach assignment conflict recovery reads current revision and weekdays together, preserving drafts on failed reads. Admin follow-up/review failures focus alerts and form submission cannot bypass conflict review. No extra product processing stage. |
| Automated checks | **516/516 Node**, **68/68 mounted Chrome scenarios**, build, **68/68 assets**, **13/13 indexing tests** passed locally. GitHub Linux CI success: feature **48824855109**, UAT **48825414157**, production **48826065226**. Independent review reran 36 Node and 28 browser scenarios; its actor-binding finding was fixed before release. Browser saves/provider actions are local fixtures; public enquiries execute actual Apps Script doPost/readback against an in-memory workbook. |
| UAT release | READY **`dpl_DSboJaU62hAVTH9cQUo9giVDGdBm`**, source `62d328de4acd64fa3c997560f6e5e36f174b9385`, assigned `uat.letsaimit.com`. Live installed-Chrome QA: 16 routes at 1440×900 and 390×844, 3 invalid form flows, 47 public HTTP pages, correct UAT backend only, zero console/page errors or attempted mutations. |
| Production release | READY **`dpl_83tz8pCXQ6uKwHDLW9Ry2SNuECVF`**, identical tested source rebuilt with production configuration, assigned `letsaimit.com`. Same live Chrome/HTTP checks pass; correct production backend only. No UAT browser bundle was promoted to production. |
| Native Google and deletion UI | Fresh sign out → real Google account chooser branded LetsAimIt → environment-specific Supabase callback → intended `/parent/?view=account` independently passed on both new releases. Deletion checkbox initially unchecked and destructive submit disabled; Cancel closes. Console warnings/errors zero. **No account purge was requested.** |
| Backend/configuration parity | Unchanged backend inventory digest **`fb5960036df29d0e174fece9815cdbe6009adece1a3b83a8bb5623116f9543e0`**; no migrations/functions/configuration/credentials/dispatch/payment changes. The prior audit-remediation live backend evidence remains the reference; this source plan is not a new live backend apply/verification claim. |
| Live limits | A complete fresh-Google → valid live trial → auto-close → real purge journey remains pending an identified disposable Google test account. No live registration, charge/refund, test email or WhatsApp send. Both live school/society bundles use the existing explicit WhatsApp handoff because Apps Script storage is unconfigured; storage/receipt/dedup behavior passed local contract tests, not a live Sheet save. |
| Durable evidence | `deployment/release-evidence/2026-12-11-submission-regressions.json`; full outside-repo audit and screenshots at `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-11/submissions/REPORT.md`. A documentation-only descendant can record this evidence; its runnable source must remain identical to the tested application commit. |


## 11 December 2026 — School and Society Database Persistence (UAT then Production)

| Boundary | Verified evidence |
| --- | --- |
| Scope/source | User explicitly requested school/society forms saved to a proper database, Chrome submission/retry/success tests, and both deployments. [PR #21](https://github.com/ankitkumarsingh1702/letsaimit/pull/21), feature `2845690b31661eb74b9631a9617c7a4b3c7f4ece`, merged UAT **`2f6210ce59def71f309a8704b8150ebfce2677db`**, identical tree then fast-forwarded to production after UAT live verification. |
| Native persistence/authorization | Separate `public.enquiries`; bounded `submit_enquiry(jsonb)` saves adult school/society fields and consent **2026-12-11** without requiring Google. Matching UUID/canonical payload returns the original receipt. Anonymous reads and app-role direct writes are denied; approved Google admin reads use the existing live identity boundary. Five new enquiries per kind/phone per 15 minutes; duplicate recovery bypasses that new-request quota. No parent/billing/notification processing added. |
| Frontend contract | Database receipt is required before success; no Apps Script or WhatsApp-primary fallback. Unchanged retry IDs and 30-minute optional tab drafts survive refresh/reopen; restored consent is unchecked and no automatic send occurs. In-memory retry works under storage restrictions; newest valid memory/tab draft wins without extending expiry. Errors preserve drafts/focus, busy submissions lock repeats/dismissal, society closes/resets/notifies, school resets its inline form with a timed dismissible status. WhatsApp is optional after saving. |
| Checks/review | **552 Node tests, 74 mounted installed-Chrome scenarios, build, 68 assets and 13 indexing tests passed**. Public enquiries have 19 scenarios; parent registration 16. GitHub CI feature **48838501457**, UAT **48839205064**, production **48842710431** all succeeded. Independent review found a partial-storage stale-draft case, which was fixed and verified before release. Mounted provider tests use fixtures; hosted live checks below are separate. |
| Applied backend parity | Only **`20261211171640_public_enquiry_database_storage.sql`**, SHA256 **`077321aedd169e3711031c406dc203fdc28ab8c00d79b1be4012d4656d030fe3`**, applied in guarded transactions to UAT `nlgfcmywgwibvmbsgkox`, then production `ktsrkjfysdqxangssrbf` after UAT validation. Both new function-body hashes match source per target; table RLS/grants verified; security advisors at minimum **error** level returned zero findings. No historical replay or fabricated CLI history. Source plan now 22 migrations / 5 unchanged edge functions, digest **`e13ea96a6000896ec1ff6cf7820c12ba7642915fd2d936a99083fa9c4e7b5633`**; plan alone remains source-only. |
| UAT application | READY **`dpl_SDX1fT5E2cRVHj6R3HsxUyF2r4sR`**, exact application source `2f6210ce59def71f309a8704b8150ebfce2677db`, assigned `uat.letsaimit.com`. |
| Production application | READY **`dpl_7XCmemsN7ZQkT5t9TTgq8aoUnEBy`**, same tested source built with production configuration, assigned `letsaimit.com`. Correct separate backend refs verified in each compiled bundle. |
| Real Chrome → RPC → DB → UI, both targets | One synthetic school and one society enquiry committed per target. Browser acknowledgement deliberately dropped after each real RPC returned its committed receipt. School refresh required renewed consent; retries used the same IDs and returned duplicate receipts. **4 real RPC attempts → exactly 2 matching persisted rows**, verified independently by direct SQL against IDs, canonical data, consent and timestamps. School reset/status and society auto-close/reset/clean reopen passed. No parent registration used these test IDs. Exact two synthetic rows per target were then removed by guarded cleanup; zero remaining. No email, WhatsApp message or financial action occurred. |
| Read-only live/SEO regression | Each target: **16 routes × desktop/mobile, 47 HTTP pages, four invalid-form flows**, zero unexpected console/page errors or attempted writes, zero Apps Script requests. JS/CSS hashes captured independently. Privacy HTML/Markdown/schema/canonical, robots, sitemap and AI catalog respond correctly; UAT noindex/0 sitemap URLs, production indexable/47 sitemap URLs. No indexing/ranking claim. |
| Preserved boundaries/evidence | Parent Google/terms/billing, public LetsAimIt branding, approved Google/Gmail configuration, SMTP/dispatch/payment flags and historical Google records remain unchanged. New current callers and automation map point to native database persistence. [Sanitized release record](../deployment/release-evidence/2026-12-11-public-enquiry-database.json); full real receipts/readbacks/cleanup/screenshots outside repo at `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-11/public-enquiry-database/REPORT.md`. Documentation-only descendants may record evidence while retaining identical runnable source. |


## 11 December 2026 — Admin School and Society Enquiry Follow-up (UAT then Production)

| Boundary | Verified evidence |
| --- | --- |
| Scope/source | User requested saved school/society enquiries in the admin dashboard with status and follow-up management, Chrome verification and both deployments. [PR #22](https://github.com/ankitkumarsingh1702/letsaimit/pull/22), feature `19ba677f1ee5168136ad74e64c6a520ed951f16c`; tested UAT merge **`b3b83af66097e83abcd8c5b17ed36670c1a5dc20`** has the identical feature tree, then fast-forwarded to `main` after live UAT verification. Production rebuilt with its own configuration. |
| Admin flow | `/admin/?view=enquiries` lists private saved enquiries, native school/society/status filters, search and 25-row pagination. A detail drawer manages status, assignee and notes; intake/consent remain immutable. Current verified Google admin checks occur before/after reads/saves and in server authorization. Revision-bound exact same-actor operation receipts protect retries; later edits conflict. Confirmed saves close/reset and show a timed dismissible page notice. Errors retain drafts. No notification, billing or extra processing stage. |
| Independent review/Unicode | Reviewer found PostgreSQL codepoint vs JavaScript UTF-16 bounds could reject a valid emoji-rich row or status-only edit. Both read and canonical save bounds now match SQL. Actual local SQL → safe DTO → frozen status-only attempt → SQL save tests cover both form types and maximum Unicode notes/assignees. Auth generation/account-switch denial, uncertain retry after polling, conflict review and receipt-close behavior reviewed without further concrete blockers. |
| Automated checks | **584 Node, 89 installed-Chrome scenarios, build/prerender, 68 assets and 13 indexing tests passed**. GitHub feature push **48851420885**, PR **48851433355**, UAT **48851596505** and production **48852885327** succeeded. Initial local aggregate passed 74 existing scenarios, then new script navigation hit its 10-second cold-Vite deadline under concurrent load; navigation alone changed to 30 seconds and latest 15 plus full GitHub 89 passed. Assertions remain 10 seconds. Browser fixtures mock only the provider boundary; real journeys below are separate. |
| Forward backend parity | Only **`20261211182649_admin_enquiry_follow_up.sql`**, SHA256 **`88d2ffb88029da906d07866db2b8512c6784348244f7bb15bcfc088df98cae76`**, applied to UAT `nlgfcmywgwibvmbsgkox`, then production `ktsrkjfysdqxangssrbf`. Both function-body hashes match source. Safe 17 authenticated column reads; three internal fields and anonymous reads denied, app direct writes denied, follow-up RPC current authenticated Google admins only. Public submit body/helper hashes unchanged; RLS/trigger/grants verified. Minimum-error-level security advisors returned zero findings per target. No history replay/repair. Source inventory **23 migrations / 5 unchanged edge functions**, digest **`28cf9141b03129afdd07809d7c64a7cde592ffaf52cf9c45dfec19bb8e044936`**; plan alone is not live parity proof. |
| UAT application | READY **`dpl_BWX1jqnESknDgizNbVbDtNxN7VhF`**, actual alias [uat.letsaimit.com](https://uat.letsaimit.com/admin/?view=enquiries), exact tested source above. |
| Production application | READY **`dpl_HnAVUKzK2wzCgm7gpahFrzVEyS96`**, actual alias [letsaimit.com](https://letsaimit.com/admin/?view=enquiries), identical source with separate production backend/build. |
| Real Chrome public → DB → Google admin → follow-up, both targets | Per target: two labelled synthetic public enquiries committed; deliberately lost acknowledgements followed by same-ID retries yield **4 native requests → exactly 2 rows**. Fresh sign out → real LetsAimIt Google chooser → correct target callback → intended Enquiries view. Both synthetic rows opened; school status Contacted and society Confirmed, assignee and notes saved. Verified receipt auto-close/page notice, reload persistence/revision 2 and unchanged reopened Save disabled. Independent SQL checks exact canonical intake/consent/time, notes/assignee/status/revision and current approved actor. Exact two synthetic rows then removed with guarded cleanup; zero remaining. No business rows changed. |
| Read-only Chrome regression | Each target: **16 routes × desktop/mobile, 47 HTTP pages, five invalid/signed-out flows**, no private enquiry SELECT without auth, zero mutations/Apps Script requests/unexpected console/page errors. Correct separate backend and four loaded JS/CSS hashes captured. Native authenticated window was 1470×867; exact 1440×900/390×844 coverage is from isolated installed Chrome. Native viewport override had no effect and was reset. |
| Limits/preserved boundaries | Hosted admin response-loss injection or multi-admin concurrency was not performed; corresponding uncertain-retry/conflict cases passed mounted Chrome and local SQL with lock-order review. Existing Google/Gmail configuration, memberships, dispatch/payment gates, parent registration and prior account-deletion limits remain. No message, email, charge/refund or purge was triggered. [Sanitized release record](../deployment/release-evidence/2026-12-11-admin-enquiries.json); full report/evidence outside repo at `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-11/admin-enquiries/REPORT.md`. Documentation-only descendants may record this evidence with unchanged runnable artifacts. |


## 12 December 2026 — Real FranTest Google Trial and Account Deletion Verification

This live verification closes the earlier pending disposable-Google trial/purge journey. It verifies the existing application release; it does not claim a new code change or deployment. Sanitized combined evidence: [real account lifecycle record](../deployment/release-evidence/2026-12-12-real-account-lifecycle.json).

| Boundary | Verified evidence |
| --- | --- |
| Account and confirmation | User selected and connected the dedicated FranTest Chrome profile. Native read-only checks confirmed a Google parent identity with no admin/owner/coach role or billing. UAT initially had no identity/request; production had one pending trial. After both new trial flows and prepared dialogs, the user explicitly confirmed both irreversible LetsAimIt deletions, including the older production trial. Google/Gmail itself was not deleted. |
| Existing live source | Both targets independently READY at **`26f0edf9453fce9efb18864123ab767849d9eebf`**: UAT **`dpl_14Qhv2b1b59BVzdKHFTMYuGfqrLD`**, production **`dpl_EWA4PygQDzJmhieDm2bXsz1wYgoG`**. No application source, backend/configuration, permission, membership or deployment changes were required by this verification. |
| Real Chrome trial flow, both targets | Programme → labelled synthetic form → real LetsAimIt Google account chooser → selected test account → correct target Supabase callback → one actual trial save → `/parent/` and Trial request received notice. Modal closed without X/refresh. Reload preserved the request; reopened fields and consent were empty/unchecked. Exact SQL trial delta was one per target; totals before deletion were UAT1 and production2. |
| Real Chrome deletion | Each prepared permanent-deletion checkbox and Delete action used the user's final confirmation. One UI deletion submit per target; dialogs closed and Parent sign-in appeared. Production's Account deleted / signed out page notice was observed. Reload on both stayed signed out; zero browser warnings/errors. At this deletion checkpoint, no post-delete Google login had yet been attempted; the separately authorized re-login stage below follows afterward. |
| Native database completion | Per exact old account: Auth users **0**, Auth sessions **0**, active owned requests **0**, completed deletion intent **1**, live Auth link **0**, status **deleted**. UAT retained **1** scrubbed/detached/closed request and **1** original private archive; production retained **2** of each, including the prior trial. Exact new marker/submission archive matched once per target. Historical trial activity totals1/2 retained; active registration notification work0; billing/live tracking/coaching/parent-email checks0. All **8** unrelated-data fingerprint/count guards per target unchanged. |
| Retention and notification limits | Existing deletion intentionally retains anonymized public requests, private archival snapshots and historical activity; row disappearance is not the completion criterion. Normal admin notification dispatch was already enabled: sent-alert history after deletion was UAT4 and production8 including older-trial history. No additional worker, test email, charge/refund, admin Auth deletion, direct DML or fabricated session was used for verification. Database verification was SELECT-only. |
| Durable evidence | Full [local report](/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-12/real-google-trial-deletion/REPORT.md), combined `EVIDENCE.json`, real Chrome observations and append-only native receipt/guard readbacks in the same outside-repository directory. Private identity/operation inputs remain in mode0600 temporary files; no credentials/session tokens were exported. This entry is verification bookkeeping, separate from the deployed source above. |


## 12 December 2026 — Fresh Google Re-login After Verified Self-Deletion

| Boundary | Verified evidence |
| --- | --- |
| Authorized follow-up | User explicitly requested signing in again with the same FranTest Google identity on UAT and production, verifying fresh app identities and no restored trials. This follows the completed real deletions above; it does not contradict their historical Auth0/session0 result. |
| Real Chrome, both targets | Existing Parent sign-in → real LetsAimIt Google chooser → same selected test identity → correct target-specific Supabase callback → My requests. **No requests yet** appeared before and after reload on both. Browser errors/warnings0. No trial was submitted. Fresh accounts remain signed in. |
| Native Auth/ownership proof | Each target has Google Auth1/new session1, with NEW Auth ID different from the deleted OLD ID. New-owned registrations0; old Auth/sessions0; no old registration relinked to the new user. Existing old completed deletion intent1/current Auth link0. Old scrubbed/detached requests and private archives remain UAT1 and production2 (including the older production trial). Staff/coach/billing counts0 and all8 unrelated-data guards per target unchanged. |
| Provenance/timing | Both existing live deployments independently READY at **`26f0edf9453fce9efb18864123ab767849d9eebf`**; UAT `dpl_14Qhv2b1b59BVzdKHFTMYuGfqrLD`, production `dpl_EWA4PygQDzJmhieDm2bXsz1wYgoG`. Production pre-signin Auth0 captured before callback. UAT baseline overlapped its callback and saw Auth1; immutable prior post-deletion Auth0 evidence and new/old identity checks remain separate. No pristine immediate UAT prebaseline is claimed. |
| Boundaries/evidence | Only real website sign-ins created fresh Auth identities/sessions; DB verification was SELECT-only. No extra trial, deletion, payment, worker trigger, membership/configuration or deployment change. Original deletion inputs/evidence unchanged; new raw IDs kept only in separate mode0600 temporary input. [Full local report](/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-12/fresh-google-relogin/REPORT.md), combined `EVIDENCE.json` and per-target Chrome/native SQL/guard artifacts in the same outside-repository folder. |

## 12 December 2026 — Mobile Chrome and Admin Layout Verification

| Boundary | Verified evidence |
| --- | --- |
| Scope/source | User requested a full mobile Chrome pass and reported real production enquiry-table overlap. [PR #23](https://github.com/ankitkumarsingh1702/letsaimit/pull/23) fixed the 360px trial heading (`f3f3acd8cc8a5765bff05c79cb39a06c4ef49448`, UAT merge `09eb4cee9156b51a98fa4b07765bffa27601a42e`). [PR #24](https://github.com/ankitkumarsingh1702/letsaimit/pull/24) added table/feedback corrections (`50e4c44455861aa7d862792ca2239cf08dfe7ad9`). Tested UAT merge **`0ce62d03a37c9c9bdcf24e92860ddb6f900b0c26`**, tree `d9bf73cbeb52eb6c25a0a35dea98d21f77d86f2f`, was fast-forwarded unchanged to `main` after actual UAT Chrome and native-data gates. |
| Concrete fixes | Mobile titles reserve the existing 48px close-control text area, keeping the 44px X clear. Enquiry free-text cells wrap within their column; phone/status/date retain readable widths, organisation ellipsis keeps full values in details, and unbroken detail subtitles wrap. A clipped tracker label is anchored so landscape documents stay within the viewport; feedback cleanup closes the captured dialog and restores focus through StrictMode. No new form stage or backend processing. |
| Automated checks | **584 Node, 99 mounted scenarios (96 mobile / 3 explicit desktop controls across 95 contexts), build, 68 assets and 13 indexing tests passed**. Local providers were mocked; no settled overflow, external provider attempts or uncaught page errors. True glyph-range containment covers valid spaced/unbroken data at1470/1440/390/360px. Populated parent-feedback fixtures cover844×390/360×780/390×844/360×420. Feature CI **49004439172**, PR **49004479419**, UAT **49004928787** and production **49005806956** all succeeded. |
| Initial real journeys | On **`445b1c740b45c26256efa05a44e97b2fc84f8ef7`**, each target completed a genuine FranTest Google round trip/trial and one school plus one society save: six actual intakes. Required consent, receipt, modal close/reset or inline reset, notices, refresh persistence and clean reopen were checked. These initial submissions are not relabelled as final-source journeys. |
| Tested UAT application | READY **`dpl_21fm5Zb7PLEx4TFtqavUKHwMAmzq`**, actual `uat.letsaimit.com`, source **`0ce62d03a37c9c9bdcf24e92860ddb6f900b0c26`**. |
| Tested production application | READY **`dpl_DFosMQorap8YYWqWntHJmjK5cZe6`**, actual `letsaimit.com`, same tested source rebuilt with production configuration. Public JS confirmed the correct separate backend and no other-target backend on each; all four target-specific JS/CSS byte lengths and SHA256s were captured before bookkeeping. |
| Final hosted Chrome | On the final fixed source, both1470px tables had all16 cells contained; Contact/Location measured180px client/scroll and the visual overlap was absent. School360px and society390px follow-up each saved once, closed with an outside notice/restored focus, and reopened after full reload at Revision2/Contacted with notes retained and no-op save disabled. Type/status/exact-search filters passed. The390px document contained its1040px table scroller; native Chrome synthesized touch and wheel reached later columns and returned. The360px trial title cleared the X; touch close restored focus/body scroll. Admin/programme warning/error counts0. Browser viewport/touch overrides were restored. |
| Native persistence/guards | SELECT-only verification confirmed all six intakes and the four exact follow-up updates: original IDs/submissions/intake/consent/timestamps unchanged, exact assignee/notes, approved Google actor and matching operation receipt. Each target's one active trial/full-row hash remained unchanged; the prior four cleaned QA enquiries remained absent; **13 adjusted unrelated-data guards per target stayed unchanged**. Current approved QA accounts/trials/enquiries are retained; no new cleanup was requested. |
| Limits and parity | Connected installed desktop Chrome used mobile metrics/touch emulation; no physical handset or software keyboard is claimed. Hosted DOM proof uses cell scroll/client widths plus observed visuals; glyph ranges are local mounted proof. No live successful enrolment, financial mutation or populated live feedback claim; those success/error cases used fixtures. Enrolment review rejected missing guardian/programme/billing consent. Account deletion was Cancel/reopen only; historical real deletion/re-login proof remains separate. No manual email, role/student change, backend migration, credential or dispatch/payment-setting write. Source inventory remains **23 migrations / 5 edge functions**, digest **`28cf9141b03129afdd07809d7c64a7cde592ffaf52cf9c45dfec19bb8e044936`**; inventory alone is not a new live backend apply claim. |
| Durable evidence | [Sanitized release record](../deployment/release-evidence/2026-12-12-mobile-chrome-layout-smoke.json); [full local report](/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-12/mobile-final-smoke/REPORT.md), final Chrome checkpoints, native digest and independent combined verification under that outside-repository directory. Hosted screenshots were observed in CUA, not claimed as saved files; synthetic before/after PNGs are separate. The IDs above identify the app actually tested; documentation-only descendants require separate READY/alias and unchanged four-asset checks and do not imply another live journey. |


## 13 December 2026 — Home, Blog and Parent Form Typography Release

| Boundary | Verified evidence |
| --- | --- |
| Authorization/source | User explicitly requested PR #25 merged to UAT, Chrome checks on Home/Blog/Register/Free Trial, then the same tested changes deployed and verified on production. Feature **`dc31ddd86813051dc0ab21846ca0d5ed98b8d97a`**, [PR #25](https://github.com/ankitkumarsingh1702/letsaimit/pull/25) UAT merge **`f11e109e38249a8ed7c1e50c077b6c40417c72bf`**, [PR #26](https://github.com/ankitkumarsingh1702/letsaimit/pull/26) production merge **`5ee0b9e7edcc8dc3548c5276c27bf546f4f04487`**. Both release trees equal **`b84392bdeb44248ed10026d3856388b5154aacdc`**; no independent production implementation. |
| Typography/interaction changes | Scalable rem roles on Home/Blog/Register and shared trial components: body16/24, article18/28, actions16/24, distinct heading/label/caption roles. Register title700; review contrast5.00:1; reading measure capped at40rem, long words wrap at320px/200% text. Paragraph wrapping avoids the demonstrated isolated final word. Tables retain tabular digits in the fallback font. Compact article Connect stays in normal flow instead of covering prose. Existing Google/consent/receipt/retry boundaries remain. |
| Automated gates | **585 Node tests,129 mounted Chrome scenarios**, separate Programme-route isolation, build, **68 assets and13 indexing tests** passed. Exact feature CI49104719539/49104724333, UAT CI49108362930 and production CI49109154092 succeeded. Browser business responses are mocked at provider boundaries; real loaded/fallback glyph fonts, fixed-width200% root text and spacing overrides are tested separately from native browser zoom. |
| UAT deployment/gate | READY **`dpl_9gcEzgKowUhqs69z9d3vDD1s9Wtf`**, sourcef11e109, assigned [uat.letsaimit.com](https://uat.letsaimit.com). The complete live Chrome gate passed before production merge. |
| Production deployment/gate | READY **`dpl_5ShdZnenLkTFmbc7pfzsYRNf7pHd`**, source5ee0b9e, assigned [letsaimit.com](https://letsaimit.com). Rebuilt with production configuration rather than aliasing a UAT bundle; the same Chrome gate passed. |
| Live installed Chrome | Both targets at1440×900 and390×844: Home roles/film playback/menu Escape+focus; Blog29→4 topic filtering, actual article navigation, FAQ expansion, keyboard horizontal table scrolling;640px desktop reading measure and clear mobile prose. Register invalid-field focus and16px errors passed; signed-in read-only review loaded actual monthly terms with all3consents unchecked. Free Trial opens, stays open on validation, has a44px mobile X clear of its title, and closes by X/Escape with opener focus/body-lock cleanup. Desktop dialog920/920px and mobile362/362px fit. Unsent synthetic review drafts were gone on fresh Register navigation. Console warnings/errors0. All temporary browser overrides restored. |
| HTTP/artifact/configuration gates | Six routes per target200 with correct UTF-8, branding, canonicals and source robots policy. UAT noindex/sitemap0; production sitemap47. Both main CSS artifacts match tested bytes **SHA256`d5cd491da40bd9190d0d6e62f458ce3048809eb1edc8d47e34d08bb780edaf3b`**. Public JS uses only the correct target backend: UAT`nlgfcmywgwibvmbsgkox`, production`ktsrkjfysdqxangssrbf`. Native Vercel metadata binds source SHAs independently of public asset hashes. |
| Backend parity/limits | Supabase/configuration source delta from6127e83 is empty. Existing **23 migrations/5 functions**, inventory digest **`28cf9141b03129afdd07809d7c64a7cde592ffaf52cf9c45dfec19bb8e044936`**, unchanged. No migration replay, configuration/credential/role/dispatch/payment change or record copy. This source plan is not a fresh live database-apply claim. |
| Live journey limits | Existing FranTest sessions were used; no new OAuth round trip, confirmed trial/enrolment save, payment, email, deletion or enquiry cleanup was performed. Synthetic reserved contact details were used only for read-only review, with all consents unchecked. Confirmed-save auto-close/reset and adverse retry/auth paths remain covered by the129 mocked-provider scenarios, not claimed as new live submissions. Mobile verification is desktop Chrome emulation, not a physical handset. |
| Evidence/maintenance | [Sanitized release record](../deployment/release-evidence/2026-12-13-typography.json). Detailed connected-Chrome, static HTTP, native deployment and CI proof is under `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-13/typography-release/`. Hosted screenshots were observed in CUA; local fixture PNGs remain separately attributed. A documentation-only descendant records these completed app journeys; its own READY/alias and unchanged artifact checks are separate from another live journey. |

## 13 December 2026 — Registration, Email and Edge Runtime Audit

Audited deployed source **`00d26a7605c00d86f2ec2886ab243d58728c43cb`** on
both targets. This was a read-only runtime audit plus a local registration fix;
no new release, confirmed submission, dispatch, payment or deletion was made.
The existing typography release remains deployed.

| Boundary | Evidence and result |
| --- | --- |
| Trial/register receipts and admin trigger | Last30-day active receipts: UAT1 trial/1 enrolment, production2 trials/1 enrolment. Each has one activity and exactly4 sent jobs for4 currently approved admins; missing/duplicate activity or unsettled registration jobs0. Maximum saved-to-sent11.34s UAT/12.31s production. Sent means recorded SMTP acceptance, not inbox delivery. Gmail connector requires reauthentication; existing logged-in Chrome supplied the separate receipt evidence below. |
| Live Chrome | Existing FranTest sessions on each site: Trial opens; incomplete submit retains draft/dialog, displays required-field/consent errors and focuses email. Manual close/reopen preserves the unfinished draft. Register enables after health/auth hydration; incomplete Review registration focuses child's name. Temporary unsent text cleared; returned both tabs Home. No OAuth round trip or confirmed save is claimed by this audit. |
| Deployed functions and guards | All5 Edge Functions ACTIVE both; downloaded17/17 user files match source. Required setting names present. Both health RPCs true;14 total source-confirmed rejection/preflight probes pass. Handler auth/signature guards are preserved; platform verify_jwt=false is intentional. These are reachability/guard checks, not valid dispatch or webhook proof. |
| Registration fix F01 | A synchronous analytics observer can throw after a matching durable save receipt, causing the form's failure path despite a saved row. Only that post-receipt observer is now fenced in the proposed branch; database/auth/timeout/receipt errors still propagate and duplicates skip analytics. Source/local reproduction confirms the conditional defect; current live analytics failure is not established. **Not deployed.** |
| F01 local checks | **587 Node tests**, **32 registration Chrome scenarios**, build/prerender, **68 assets**, **13 indexing tests** pass. The21 transport tests overlap the587 and are not added together. The new mounted real-component case uses mocked Google/Supabase/analytics boundaries and proves confirmed receipt closes/resets with an outside notice despite an observer throw. |
| Billing F03 — P1 unresolved | Last24h SELECT-only aggregates: **864 failed reconciliation jobs/3 invoices UAT;288/1 invoice production**, plus4 failed reminders per target. New failed jobs recur every5min/invoice. Full-migration local SQL reproduces terminal failure followed by a new time-bucket job. These are active invoices, not established as disposable QA. Successful minute cron/HTTP200 hides business failure. |
| Provider diagnosis limit | provider_mismatch combines provider rejection, invalid snapshots and ownership/duplicate conditions. Available upstream status is discarded. DB metadata has no historical merchant/key binding; equal current key-ID digests prove equality only, not ownership/mode/correctness. Underlying provider cause remains unknown. No secret replacement, provider request, financial guard bypass or falsely verified checked_at was used. |
| SMTP acknowledgement F02 | Local mocked transport accepts SMTP, loses finish-RPC acknowledgement, then retries with the same Message-ID. This is at-least-once dispatch uncertainty, not proof of duplicate inbox delivery. Staff/billing retry policy unchanged; parent attendance retains its separate unconfirmed/no-auto-resend boundary. |
| Admin deliverability F04 | In one existing approved admin's Gmail, the seven-day search including Spam/Trash found existing trial, enrolment and digest alerts labelled Spam. An opened two-message trial conversation independently contained one UAT and one production admin link, both with Spam banners. Gmail attributed classification to similarity with earlier spam. The opened production message's original-header summary showed SPF/DKIM/DMARC PASS. This proves received-but-Spam for both trial alerts in this mailbox, not a failure of authentication or a result for every recipient. No new mail, labels, filters or sender changes. |
| Scheduler/coaching limits | Four expected minute crons active;1440 successful SQL runs each/target in24h. No pending deletion recovery. Manual Gmail/parent attendance gates enabled; AMP intentionally paused. UAT historical coaching mail exists; no fresh production coaching delivery or valid webhook invocation was verified. Private queue/activity RLS and direct-grant checks pass. |
| Declared email behavior | Trial/register alerts approved admins; no parent welcome/trial receipt is declared. School/society intake and follow-up save to DB with no automatic email/WhatsApp. No test email or authenticated worker drain was performed. |

Detailed sanitized evidence is in
`/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-13/runtime-audit/`, including
`AUDIT-REPORT.md`, native read-only aggregates, Edge source/log comparisons,
local reproductions and test logs. The proposed fix does not resolve billing or
establish exactly-once mail delivery. No credentials, records or dispatch gates
were changed.


## 14 December 2026 — Registration, Mail Delivery and Billing Runtime Fixes

This release resolves the findings from the preceding audit. The earlier audit
entry remains a record of what was known before these fixes and live checks.

| Boundary | Verified evidence |
| --- | --- |
| Authorization and tested source | User explicitly authorized all findings fixed, UAT verification, then production. [PR #27](https://github.com/ankitkumarsingh1702/letsaimit/pull/27) added receipt/delivery/backoff fixes; [PR #28](https://github.com/ankitkumarsingh1702/letsaimit/pull/28) added bounded diagnostic stages; [PR #29](https://github.com/ankitkumarsingh1702/letsaimit/pull/29) corrected the demonstrated provider contract cases. Final tested UAT **`2e643ffce324e439b1e324443aa8c5754d6733be`** was promoted through [PR #30](https://github.com/ankitkumarsingh1702/letsaimit/pull/30) to production **`a65e30e06b6d0ee5de9b833f795fb2f399a0b1c1`**. Both application trees equal **`8ff11b4c13a275ae8591e6af5f740c8b8df86618`**. |
| Registration F01 | A matching durable receipt now completes/reset/closes even if its analytics observer throws. Validation, Google identity, affirmative consent and receipt checks still apply. The observer failure was reproduced locally with mocked boundaries; no live analytics throw is claimed. Real consented Google trials below separately prove normal hosted completion. |
| SMTP F02 | Notification, billing and staff-coaching mail persist a begin-send boundary, recheck current recipient/lease eligibility, and surface **unconfirmed** separately. Known nonacceptance can retry within bounds; possible acceptance, SMTP timeout or lost completion acknowledgement is quarantined without automatic resend. Stable Message-ID and dedupe remain; fault-injected tests prove no second SMTP attempt after accepted/lost-ack cases. This is not an exactly-once delivery or inbox guarantee. |
| Billing F03 | Reconciliation backoff prevents the demonstrated five-minute job regeneration; reminders use the same collectible eligibility cohort. Fixed status/stage/reason diagnostics expose real failures without private payloads. A missing reverse invoice reference is accepted only with the verified current invoice/order/payment chain. Only explicit captured-payment zero refund totals plus known local zero omit refund enumeration; nonzero/unknown evidence retains bounded exact-payment listing and strict rejection. The original upstream refund-list403 account/permission cause remains unknown. |
| Automated gates | **635 Node tests/0 failures,130 mounted browser scenarios plus1 separate Home/Programme scope-isolation check**, build, **68 assets,13 indexing tests** and47 public discovery pages passed. Feature push/PR CI **49158341685/49158503894**, final UAT push **49159094203**, promotion PR **49159923780** and actual main push **49161041053** succeeded. Browser financial/destructive/provider responses are mocked; live runtime evidence below is separate. |
| Applied backend | Both targets received only the same two new forward migrations, once each: `20261213185930_billing_runtime_retry_and_delivery_guards.sql` and `20261213190016_notification_coaching_delivery_uncertainty.sql`. Independent SELECT readbacks matched15 function bodies,3 service-only begin-send RPC grants,6 business guards, flags, columns/indexes/trigger. No history replay. Both targets have5 ACTIVE Edge Functions;18/18 downloaded user-source/config files match the tested source. Health true and7 safe guard/preflight checks per target passed; UAT guards were observed at982cd and unchanged through final source. These rejection checks do not establish valid webhook/dispatch success. Source inventory is **25 migrations/5 functions**, digest **`cfafca4b8e3a0ae3281f20e01cc5bc074c603f865faa3fa5d5b9c68373864c41`**; the plan alone is not live parity proof. |
| Actual billing recovery | After reviewed, exact-scope retry timestamp updates only (UAT3 rows; production1), existing normal cron completed **3 UAT/1 production reconciliations**, produced fresh checked snapshots and cleared all cohort backoff counters/open reconciliation jobs. Each target recognized **one existing captured payment**, appended exactly1 matching capture ledger row/0 refunds and completed1 canonical receipt mail job at attempt1. No new charge, refund, direct financial business DML or manual worker drain. Unrelated/identity/flags and monotonic accounting protections passed. Production's immediate frozen pre-worker hash mismatch is retained: cron finished before SELECT; subsequent reviewed monotonic protection passed. |
| Hosted applications/configuration | UAT READY **`dpl_Dp2wyfPtjKrpihvBTeRmKHz1SgT9`**, actual [uat.letsaimit.com](https://uat.letsaimit.com), source2e643. Production READY **`dpl_EG7sFzhbgTsuUCNcDQGTyGH8nkos`**, actual [letsaimit.com](https://letsaimit.com), sourcea65e30e, correct production build environment. Six routes per target200 with branding/UTF-8/canonicals/robots; UAT noindex/sitemap0, production sitemap47. Public JS contains only its own backend reference. Main/Admin JS/CSS fingerprints captured per target; shared main CSS SHA256 **`d5cd491da40bd9190d0d6e62f458ce3048809eb1edc8d47e34d08bb780edaf3b`**. |
| Real Chrome trial/register | UAT actual journey belongs to **`982cd0103bcef73734155f5fc40328080782374b`**; its public UI is unchanged through final2e643. Production actual journey belongs to **a65e30e**. On each: selected test identity signed out, consented synthetic trial → real **LetsAimIt** Google chooser/correct callback →1 confirmed save, outside notice, automatic close without X/refresh,0 dialogs/body unlock, reload persistence and blank/unchecked/clean reopen. Native proof confirms1 saved row/1 activity/4 current-approved-admin SENT jobs at attempt1 per target; old unrelated records/flags preserved. Register empty Review retained the form, showed8 errors and focused child's name with16px inputs; no new enrolment saved. Blog topic filter29→5 passed; console warnings/errors0. Connected installed desktop Chrome used390×844 mobile metrics, restored afterward; no physical handset claim. |
| Inbox/admin review F04 | Seven legitimate existing conversations were recovered in **one approved mailbox**. Separately, each matching fresh UAT/production trial alert arrived directly in that mailbox's Inbox with no Spam banner/manual move. Production shared a Gmail thread with UAT, but its new timestamp/marker/exact production request link were independently checked. Native4 SENT jobs prove SMTP acknowledgement; only the inspected mailbox has inbox-placement proof. Each exact admin link opened Pending review/free trial/no fee; GET did not accept. Explicit acceptance was cancelled, then the request closed cleanly; no decision saved. |
| Retained history and limits | Eight historical retired UAT creating invoices remain noncollectible with0 current open jobs; failure history was not deleted or fabricated as done. The two authorized new QA trial receipts remain saved. No new payment/refund/cancellation, successful enrolment, deletion or fresh coaching-delivery journey. Receipt-email inbox placement and other admins' inboxes were not checked. No multi-day reliability claim. Existing approved Google/Gmail configuration, credentials, dispatch/payment flags and target data separation were preserved. |
| Evidence and bookkeeping | [Sanitized release record](../deployment/release-evidence/2026-12-14-runtime-fixes.json); detailed Chrome/native/CI/Edge/HTTP proof under `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-14/runtime-fixes/`. Exact user/request/provider IDs remain outside Git. Application gates above are complete; the documentation-only descendant's READY/aliases/CI and unchanged four-runtime-asset comparison are recorded separately, without claiming another user journey. |


## 14 December 2026 — School and Community Enquiry Admin Emails

The user authorized enquiry alerts to the existing approved admins, UAT testing
and then production. Consulting and the public coaching site share this backend;
the release carries both existing and new notification contracts.

| Boundary | Verified evidence |
| --- | --- |
| Tested source and promotion | [PR #37](https://github.com/ankitkumarsingh1702/letsaimit/pull/37) introduced the alerts; [PR #39](https://github.com/ankitkumarsingh1702/letsaimit/pull/39) preserved the existing consulting extension and complete upgrade path. Final feature **`bc7ace898debc1e6a094675f176111f312ed0f9f`**, UAT **`747f14b9630e67f33d2dd4c88e174906b8956551`** and production **`371e719a79b1baa4e2c2a30c7228526fa0a38a40`** from [PR #38](https://github.com/ankitkumarsingh1702/letsaimit/pull/38) share tree **`b14531ab80752ebdfba944904be3d726c65a6c72`**. |
| Behavior and recipients | A new school/society save atomically queues one private `new_enquiry` job for each current approved admin. Exact retries return the original receipt; follow-up edits do not send new intake mail. Escaped canonical adult details and received IST appear in fixed school/community subjects, with the correct environment's `/admin/?view=enquiries` action. Existing current-membership, lease, begin-send and uncertain-delivery safeguards remain. Forms do not collect an enquirer email; these are admin alerts. The four-member roster is unchanged; the public coach address was not added. |
| Compatibility correction | The first production `20261214161111_enquiry_admin_email.sql` transaction safely rolled back because it omitted the already-live `consulting_enquiry` kind. The earlier UAT apply also required restoration of consulting support. Four newer production consulting jobs failed before SMTP while that renderer was missing, then the same jobs recovered through the normal worker to **4 SENT at attempt4**, with **0 duplicate jobs** and no manual drain/reset. The prior **12 SENT** consulting jobs stayed intact. The existing consulting migration, DTO and reply-only email action are now explicitly carried in source. Upgrade regressions seed consulting sent/unconfirmed/pending jobs and the actual UAT/production starting states. |
| Applied backend | The original UAT migration SHA **`f6470c557b20c25f29d1d7e161d0fb22f505741b22287c7463df3c44ee9c25f4`** remains unchanged. Both targets received only the complete new forward bridge **`20261214165448_enquiry_email_contract_compatibility.sql`**, SHA **`193748f5a32ad8002185ad14d32659cf9776b0e0a1b1b0b5793d4dd0594d7872`**, once: UAT **17:11:00 UTC**, production **17:18:23 UTC**. Independent SELECT passed **21 feature/catalog/grant checks** and **9 protected business/consulting/outbox groups**, flags and RLS; ERROR-level advisors returned0 findings. Existing `20261214044746_consulting_enquiry_notifications.sql` SHA **`fbbfa5c09670f36dc4ae16112b5e7926113fabc29be3d5ee97bddf2dc4de2bb9`** was imported as the already-applied baseline and was **not replayed**. Production's earlier failed enquiry migration was not replayed; the bridge supplies its complete feature. No history repair or automatic backfill. |
| Source and runtime gates | **677 Node tests/0 failures,130 mounted browser cases plus1 separate isolation check**, build, **68 assets** and **13 indexing checks** passed. Feature push/PR39 **49342373480/49342409623**, UAT merge **49344412838** promotion PR38 **49344427818** and actual main push **49346152481** succeeded. Both targets have5 ACTIVE Edge functions and **18/18** downloaded user-source/config files matching the final tested backend; health true and7 safe rejection/preflight checks each. Inventory **28 source migrations/5 functions**, digest **`215420666bcaacbb7318132f5601f27ef3e94f8364c69b85bbcbd486f453aeee`**; source inventory alone is not proof that every historical file was executed on each target. |
| Hosted applications | UAT READY **`dpl_87A7RvPUmp54FafwUrkF1FoTazPe`**, actual `uat.letsaimit.com` on747; production READY **`dpl_5rEtop8nfJnYAu6nDhVowEvRMaEy`**, actual `letsaimit.com` on371 and its own production configuration. |
| Final real Chrome/native journeys | After the bridge and final READY application, each target saved **one fresh school + one fresh society enquiry**, current contact consent **2026-12-11**, status New/revision1, with **8 current-approved-admin SENT jobs at attempt1**. School fields/consent reset and confirmation appeared. The society modal auto-closed, body scroll unlocked and reopening showed empty named fields/unchecked consent. Society used installed desktop Chrome at **390×844**, document/viewport390 with no horizontal overflow, and the override was restored. Production page console warnings/errors0. Prior UAT QA receipts remain a separate historical checkpoint. |
| Actual Inbox/admin evidence | Both matching final school and community messages arrived directly in **one approved admin Inbox per target**. Saved details, received IST and correct target action were checked. Following the community action opened that environment's existing admin enquiry list with both exact new QA records visible. The other three recipients have SMTP acknowledgement proof only. No global Inbox, future Spam-placement or absolute exactly-once guarantee. |
| One saved missed alert | Exactly **one pinned existing non-QA production society enquiry**, saved at **9:17 pm IST**, was queued once for the current four admins after the final production gates. Normal cron completed **4 SENT at attempt1** (latest17:28:09 UTC). Original source/body/status and all current QA/consulting/other data were unchanged; no manual wake/drain/reset or mass backfill. A canonical Message-ID Inbox search independently found the recovered community email in the connected approved mailbox with the correct received IST and production action. Its submitter identity was not attributed to the WhatsApp screenshot. |
| Evidence, preservation and limits | [Sanitized release record](../deployment/release-evidence/2026-12-14-enquiry-admin-email.json); detailed Chrome/native/CI/Edge proof in `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-14/community-email-gap/`. Private identities/request/job IDs remain outside Git. Existing Google/Gmail credentials, recipients, dispatch/payment flags and real enquiry/follow-up/billing/registration data were preserved. No approval, payment, refund, account deletion or fresh Google-auth journey in this release. Labelled QA records remain saved. Initial school network testing failed before native commit; committed-ACK-loss behavior is regression-test proof, not a claimed live fault. Documentation-only descendant verification is recorded separately through exact READY aliases, CI and unchanged four-runtime-asset fingerprints per target; it does not imply another browser submission. |


## 14 December 2026 — Email-only School and Community Alert Recipient

The user explicitly confirmed one additional address for school/community alerts
on UAT and production, with no admin-role grant. The address remains outside Git.

| Boundary | Verified evidence |
| --- | --- |
| Tested source | [PR #41](https://github.com/ankitkumarsingh1702/letsaimit/pull/41), feature **`3d2b6b349cff3e5d8314396f5bb8a06310d613f9`**, merged UAT **`40614b5fa35a84a70904beee10e5a294cfe7f319`**, identical tree **`16afd5a5a54ce5a256b8c3ad7b615efab867d909`**. [PR #42](https://github.com/ankitkumarsingh1702/letsaimit/pull/42) carries this tested source plus its release record to production. Final promotion metadata is recorded separately from the actual journeys below. |
| Recipient and access scope | New private, canonical-email configuration is empty on migration; one exact confirmed enabled row was then saved per target. Only `new_enquiry` unions the existing four admins and enabled extra, deduplicating overlap. School/community therefore have **5 recipients**; registration, digest and consulting alerts retain **4 admins**. Current recipient eligibility is checked in prepare and again by unchanged begin-send. No Auth, admin, owner or coach role is added; dashboard and follow-up remain approved-Google-admin only. No historical enqueue or resend. |
| Applied backend | Only **`20261214174412_enquiry_email_recipients.sql`**, SHA256 **`718e97d0f9d2571c85fafe06bab755f0c4213687398fcc1da95f3c307644b5e5`**, committed once per target. Separate configuration committed only after actual empty-schema readback plus a bound full-ACL check. UAT schema/config: **18:13:06/18:14:25 UTC**; production: **18:21:11/18:21:48 UTC**. Independent SELECT passed **8 feature checks/9 preserved groups**, settings/catalog/four-role roster, exact one extra and non-admin target. All **7 table/4 column privileges** for PUBLIC, anon, authenticated and service_role were denied; new-table noninternal triggers0. No migration history replay. |
| Native verifier correction | The first UAT transaction and bounded diagnostics rolled back completely. Actual native PostgreSQL17.11 omitted two `pg_constraint` type=n rows included by the local golden; both column NOT NULL values already matched. The verifier now normalizes only those metadata rows and still independently checks column NOT NULL, CHECK, PK/index, defaults and RLS. Six safety fixtures passed, including NOT NULL drift rejection; source SQL stayed unchanged. |
| Automated and runtime boundaries | **691 Node tests/0 failures,130 mounted browser checks plus1 separate isolation check**, build, **68 assets/13 indexing checks** passed. Feature push/PR **49352812324/49352862749**, UAT merge **49354034388** and promotion PR42 at406 **49354169931** succeeded. Browser/provider tests are local fixtures. Source inventory **29 migrations/5 functions**, digest **`890cdc7b2b42b67545406830648942110a0bdabbc8067f8cbd15575e16513405`**, is not live history proof. No frontend, worker, template, SMTP credential or Edge file changed; no Edge redeployment was needed. |
| Actual public Chrome and database | UAT public UI **406**, READY **`dpl_CpJTz2FGrn52i2Z9iM5yuqu2umzF`** on its actual alias; production public UI **`8f0c90957bc3557f1cd52ff2c52a14091c87de81`** on the existing production deployment during the journey. Both exercised live schema29/configuration: **one school + one society save per target → 2 canonical rows/10 SENT at attempt1**, including **2 jobs to the confirmed email-only recipient** and0 other-kind jobs to it. School reset/status and society automatic close/body unlock/clean unchecked-consent reopen passed. Existing data, consulting/history/jobs, settings, catalog and recipient configuration were preserved. UAT main/Admin JS+CSS matched8f in all4 path/byte/hash comparisons. |
| Sender Sent-copy proof and limits | In the approved sender's connected Gmail, **both canonical Message-ID searches per target** matched the school/community Sent copies; explicit To headers matched the confirmed recipient, with exact target content and correct environment admin action. This is **not recipient Inbox or Spam inspection**. Native SENT is SMTP acknowledgement, not a guarantee of placement or future delivery. Existing admin links still require admin authorization. No payment, approval, deletion, fresh OAuth or other notification-kind expansion; the two labelled QA rows per target remain. |
| Evidence and finalization | [Sanitized release record](../deployment/release-evidence/2026-12-14-enquiry-email-recipient.json); detailed native/Chrome/Sent/CI proof outside Git in `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-14/notification-recipient-addition-2026-12-14/`. Exact target address and row/job/message identifiers are private. Final Git/Vercel READY aliases, CI and four runtime asset fingerprints per target are recorded separately after the documentation descendant/promotion; no repeated browser journey is implied. |

## 15 December 2026 — All Public Form Notifications

The user requested alerts for every saved public form, including the previously
confirmed email-only recipient. All coaching-site entry points share the trial,
enrolment, school or society intake; consulting retains its separate shared-backend
contract. Manual WhatsApp/mailto links and unused historical Google Forms are
separate channels, not newly saved website submissions.

| Boundary | Verified evidence |
| --- | --- |
| Source and behavior | [PR #44](https://github.com/ankitkumarsingh1702/letsaimit/pull/44), feature **`3dcf960d97f8d334a75228dfc217c4076bde9456`**, UAT merge **`95e26469ba88f16d684f0a4e4ad454f283229f6c`**, equal tree **`7db2c40b1e57935133c91c91cc4202879ac5bc53`**. The existing private recipient setting now covers `new_request`, `new_enquiry` and `consulting_enquiry`: Current configuration yields **5 deduplicated recipients** per newly saved intake. Periodic digests retain the **4 existing admins**. No recipient seed, role grant or historical backfill. |
| Renderer and automated checks | Registration body validation now matches saved Unicode character bounds and accepted separators, retaining HTML escaping and strict headers/origins. **710 Node tests/0 failures, 130 mounted browser checks plus 1 isolation, build, 68 assets and 13 indexing checks** passed. Feature push **49490946002**, PR **49490952156** and UAT merge **49491836255** all succeeded. Actual SQL/worker fixtures cover all five intake modes, retries/conflicts/errors, dedupe, revocation and unchanged history; provider operations are mocked. |
| Applied backend | Only forward **`20261215073458_all_public_form_notification_recipients.sql`**, SHA256 **`56691f81bbe7c34900f225af8d016f540dce3a03bd9f344148873c1d8fe3976a`**, applied once per target after the matching Edge source. It changes three routing bodies and one table comment, without configuration or business-row edits. Both readbacks passed **12 feature checks**, private ACL, existing roles/settings/configuration and per-target preservation guards. Post-change ERROR-level advisors reported no issues on either target; warnings/info were not assessed. Each target's unrelated catalog differences remain intact: UAT **133 functions/29 tables**, production **130/28**; this is not a claim of cross-target catalog equality. |
| Edge and hosted UAT | `admin-notifications`, `billing-worker` and `coaching-worker` are ACTIVE on both targets with gateway JWT behavior retained. **25 returned source/config copies per target** match feature3dc; API unbundle omitted **2 lockfile copies per target**, whose remote bytes were not observed. UAT versions **20/22/20**, production **12/11/11**. UAT READY **`dpl_Au1pq11bkQki5z4bXKYNQhgjNRB7`** serves its actual alias at95; its four runtime JS/CSS assets match the fresh4d7 baseline and contain only the UAT backend. |
| Real intake journeys | Per target: **3 connected-Chrome saves** (trial, school, society) plus **1 separate native anonymous consulting RPC** yielded **4 canonical rows/20 SMTP-acknowledged SENT jobs at attempt1**, including **4 to the confirmed recipient**. Trial used a literal Unicode line separator, the signed-in FranTest identity and successful body rendering; all three website forms reset/closed correctly. UAT trial tab initially loaded4d7 with identical runtime assets while the alias served95; school/society loaded95. Production public UI was921 with feature3dc backend. Register Chrome entry/8-error validation passed; fresh enrolment submission/terms acceptance and a fresh Google round trip were not performed. Enrolment save/email coverage is actual SQL/worker regression proof. |
| Delivery and preservation | Both targets' **four canonical sender Gmail Sent copies** had the correct explicit To headers, saved content and target actions; the trial Unicode separator was visible. Consulting retained its reply-only action. No email link saved a decision. Recipient Inbox/Spam was not inspected. A normal UAT08:00 digest separately sent **4 jobs to existing admins only**; it is excluded from the20 intake jobs, and the added recipient received no digest. Old records/jobs, admin memberships, credentials, dispatch and billing/coaching settings remain preserved. No payment, approval, deletion or reply action. Labelled QA records remain saved. |
| Evidence and final source | [Sanitized release record](../deployment/release-evidence/2026-12-15-all-form-notifications.json); detailed native/Chrome/Sent/CI evidence outside Git under `LetsAimIt-audit-2026-12-15/all-form-alerts/`. Recipient values and exact row/job/message identifiers stay outside Git. Final documentation-descendant/promotion SHA, CI, READY aliases and runtime fingerprints are recorded separately; those metadata builds do not imply repeated browser submissions. |

## 16 December 2026 — Four GSC-Traffic-Matched SEO/AEO Guides (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorized target | Explicit user selection via in-chat confirmation (`Full production release & indexing: merge and deploy to prod (letsaimit.com), update discovery baseline, run IndexNow + Search Console sitemap & URL Request Indexing in browser pane`). Deployed and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #46](https://github.com/ankitkumarsingh1702/letsaimit/pull/46), then promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #47](https://github.com/ankitkumarsingh1702/letsaimit/pull/47). |
| Tested application source | Implementation `76aa15f` + refreshed 51-page discovery baseline `7875c93`, merged into `uat` at `aea6cc2851e6e443f4b24d886c255fc0b0ea0460` (PR #46) and promoted into `main` at `24a4428584deca706d00f54a5a896d60936d4c81` (PR #47). |
| Traffic basis & SEO/AEO content | Inspected `sc-domain:letsaimit.com` Search Console traffic (`25` clicks, `1,135` impressions, `3` Generative AI clicks / `175` impressions; India `92%` of clicks, mobile `64%`) and expanded the public indexable site from **47 → 51 pages** (`57` prerendered routes, `36` blog guides, `0` orphans) via `src/features/blog/guides/dec16-traffic-seo-guides.js` — each with question-phrased H2s, a semantic HTML table, external citations and **7 anchored `#faq-*` items** (`28` new `FAQPage` JSON-LD entries): (1) `/blogs/personal-trainer-and-physical-training-for-kids-bangalore/` (`1,101` words), (2) `/blogs/healthy-weight-stamina-and-athletic-training-for-kids-bangalore/` (`1,073` words), (3) `/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/` (`1,093` words), and (4) `/blogs/how-to-play-football-basic-rules-for-beginners-and-kids/` (`1,255` words). Added contextual links in `src/features/locations/local-pages.js`, tracked the module in `scripts/discovery.mjs`, added `4` permanent `308` redirects in `vercel.json`, refreshed `deployment/discovery-baseline.json`, and updated `tests/seo.test.js` & `tests/discovery.test.js`. |
| Automated checks | **710 / 710 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks** (`20,506,971` bytes), **10 / 10 Playwright responsive blog/home typography checks**, production build (`57` routes, `51` public indexable, `0` orphans), and `6 / 6` CI + Vercel checks passed on both PR #46 and PR #47. |
| UAT deployment | Vercel `letsaimit` deployment `AEakGTH4TRBvcQ5tXibjktU6Y2id` (`success`) from `aea6cc2851e6e443f4b24d886c255fc0b0ea0460`, live on `https://uat.letsaimit.com`. Verified HTTP `200`, `308` redirects, `noindex, follow`, self-canonicals, `Article` + `FAQPage` JSON-LD, `.md` HTTP `200` on all 4 new URLs; UAT manifest (`51` public / `0` indexable), empty `/sitemap.xml` (`0` URLs), and compiled JS (`/assets/index-DlXqVULs.js`) targeting UAT Supabase `nlgfcmywgwibvmbsgkox` only. |
| Production deployment | Vercel `letsaimit` deployment `DN8BF3Qv3KEDsB9Mds6LnMmreCHV` (`success`) from `24a4428584deca706d00f54a5a896d60936d4c81`, live on `https://letsaimit.com`. Verified HTTP `200`, `308` redirects, `index, follow, max-image-preview:large`, self-canonicals, `Article` + `FAQPage` JSON-LD, and `.md` HTTP `200` on all 4 new URLs; verified `/discovery-manifest.json` (`51` public / `51` indexable), `/sitemap.xml` (`51` URLs), `/robots.txt` (`Sitemap:` present), `/llms.txt` (all 4 present), `/llms-full.txt` (`200`), `/.well-known/ai-catalog.json` (`51` pages), and compiled JS (`/assets/index-DtmFRIpQ.js`) targeting Production Supabase `ktsrkjfysdqxangssrbf` only. |
| Post-deploy indexing receipts | `scripts/force-index.py --submit` verified all `51` live production URLs (`liveVerified: true`) and **IndexNow accepted `7/7` changed/new URLs** (`44` unchanged, `0` pending). Scripted `GOOGLE_ACCESS_TOKEN` is absent and ordinary blog pages have `0` eligible URLs for the restricted JobPosting/live-stream Indexing API. In Google Search Console (`sc-domain:letsaimit.com`, `ankitkumarsingh97593@gmail.com`), resubmitting `https://letsaimit.com/sitemap.xml` returned **`Success`** (`Submitted: 16 Dec 2026`, `Last read: 16 Dec 2026`, **`51` discovered pages**, up from `47`). Subsequent URL Inspection + **Request indexing** succeeded cleanly across all `5/5` URLs (`Indexing requested` confirmed with zero quota/CAPTCHA failures): `/blogs/healthy-weight-stamina-and-athletic-training-for-kids-bangalore/`, `/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/`, `/blogs/how-to-play-football-basic-rules-for-beginners-and-kids/`, and `/blogs/` already reported **`URL is on Google` (`Page is indexed`)**, while `/blogs/personal-trainer-and-physical-training-for-kids-bangalore/` reported `Discovered – currently not indexed` and was added to Google's priority crawl queue (`Indexing requested`). Live visual check at `1440x900` confirmed `/blogs/` spotlight & library cards and `/blogs/personal-trainer-and-physical-training-for-kids-bangalore/` hero, byline, table, FAQ accordion, further reading, and JSON-LD rendered cleanly with zero console errors (minor desktop first-column table-header word-wrap noted for future polish). Submission and indexing confirm inclusion state only, not rankings or AI citations. |
| Backend & parity | `npm run parity:plan` confirmed unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 17 December 2026 — 15 CTR Upgrades (Coach Dhiraj US Credentials), AEO Entity Schema, 2 Linkable Tools & Privacy-Safe GA4 (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorized target | Explicit user production instruction (`"now work on this and get it done make sure ye indexed ho sbb kuch prod pe sbbb kuch indexed hona chaiye smje ... Get shit done"`). Shipped and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #48](https://github.com/ankitkumarsingh1702/letsaimit/pull/48) (`868521f`, Vercel `AoswDyE1hHdPhTXSNp4v9VrvC7cT`) and [PR #49](https://github.com/ankitkumarsingh1702/letsaimit/pull/49) (`d6a1c0e`, Vercel `9Q6BjSMV4jkhXwdsJXGoUmPNPnKY`), then promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #50](https://github.com/ankitkumarsingh1702/letsaimit/pull/50) (`8500d60e6045c9d92ff6e68405ba98abf686b72a`, Vercel `4pQoWqEkmQjUN7forFFtofthJRXT`). |
| CTR, AEO schema & linkable utility changes | Upgraded Titles & Meta Descriptions across **15 priority GSC pages** (including `/bengaluru/basketball-coaching/`, `/bengaluru/football-coaching/`, `/coach/`, `/`, `/bengaluru/`, `/blogs/beginner-football-rules-and-skills/`, `/blogs/basketball-shooting-drills-for-kids-bangalore/`, `/blogs/football-dribbling-drills-for-kids/`, `/blogs/girls-football-coaching-bangalore/`, `/blogs/football-coaching-fees-and-free-trial-bangalore/`, `/blogs/football-coaching-by-age-5-to-14-bangalore/`, `/blogs/football-coaching-sarjapur-road-chandapura-bangalore/`, `/blogs/kids-fitness-programmes-bangalore/`, `/blogs/beginner-basketball-skills/`, and `/blogs/how-to-play-football-basic-rules-for-beginners-and-kids/`), maximizing US-licensed Coach Dhiraj Mishra (ex-Frisco, TX Head Coach) credentials on football/coach/core pages while keeping basketball credential scope strictly truthful. Enriched `src/lib/seo.js` (`Person` `alumniOf`/credentials `validUntil: 2027-05-01`, `Organization` `slogan`/WhatsApp `ContactPoint`/`containsPlace`, route-aware `SpeakableSpecification`, `Article.mentions`) and `scripts/discovery.mjs` (`llms.txt` Quick Facts + `ai-catalog.json` `founder`/`programme`). Fixed desktop blog table mid-word wrapping (`src/styles/blog-typography.css`). Expanded public indexable inventory from **51 → 53 pages** (`59` prerendered routes, `0` orphans) with 2 new linkable assets: `/tools/kids-activity-planner/` (`WebApplication` + `FAQPage`) and `/resources/kids-sports-safety-checklist/` (`FAQPage` + `@media print`), plus `308` redirects in `vercel.json` and refreshed `deployment/discovery-baseline.json`. |
| Privacy-safe GA4 setup (`Production` only) | Updated `src/lib/analytics.js` (`ALLOWED_PAGES` derived dynamically from `PUBLIC_PAGES` + `register`/`notfound`, zero PII, covered by `tests/analytics.test.js`). Created GA4 property **LetsAimIt** (`570594835`) & Web Stream **LetsAimIt Production** (`16566298155`, Measurement ID `G-59G8BK3LH9`) under `ankitkumarsingh97593@gmail.com` with **Enhanced measurement OFF**, **Google signals OFF**, and **User-provided data collection OFF**. Saved `VITE_GA4_ID` (`G-59G8BK3LH9`) and `VITE_GA4_MANUAL_EVENTS_ONLY_CONFIRMED` (`true`) scoped to **Vercel Production only**. Verified `G-59G8BK3LH9` is present in live Production JS (`/assets/index-xr0I4udW.js`, Production Supabase `ktsrkjfysdqxangssrbf` only) and absent from live UAT JS (`/assets/index-BgOMIH75.js`, UAT Supabase `nlgfcmywgwibvmbsgkox` only). |
| Automated checks | **711 / 711 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks**, **10 / 10 Playwright responsive blog/home typography checks**, production build (`59` routes, `53` public indexable, `0` orphans), and `6 / 6` CI + Vercel checks on PRs #48, #49, and #50. |
| Live production & indexing receipts | Live `https://letsaimit.com` verified HTTP `200`, `308` redirects, `index, follow, max-image-preview:large`, self-canonicals, `.md` HTTP `200`, `/discovery-manifest.json` (`53`/`53`), `/sitemap.xml` (`53` URLs), `/llms.txt` (Quick Facts + both tools), and `/.well-known/ai-catalog.json` (`53` pages, `founder: Dhiraj Mishra`). `scripts/force-index.py --submit` verified all `53` live URLs (`liveVerified: true`) and **IndexNow accepted `53/53` URLs** (`0` pending). In Google Search Console (`sc-domain:letsaimit.com`), resubmitting `https://letsaimit.com/sitemap.xml` returned **`Success`** (`Submitted: 17 Dec 2026`, `Last read: 17 Dec 2026`, **`53` discovered pages**, up from `51`). Priority URL Inspection for `/tools/kids-activity-planner/` triggered a Google CAPTCHA (`BOT_CHECK_DETECTED`), so manual priority-crawl clicks across the 8 target URLs await user CAPTCHA completion in the browser pane. Provider receipts and sitemap discovery do not establish search inclusion, rankings, or AI citations. |
| Backend & parity | Unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 17 December 2026 — GSC Technical SEO Fix Bundle: VideoObject `uploadDate`, Legacy `.html` 308 Redirects & Money-Page Internal Link Equity (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorized target | User selected the recommended GSC technical SEO fix bundle after the live `sc-domain:letsaimit.com` diagnostic audit (extending standing production/indexing authorization). Shipped and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #51](https://github.com/ankitkumarsingh1702/letsaimit/pull/51) (`2cba601083571f86d9b9333b77f5157d652c374e`, Vercel `B5ZJYTpG5kWchJNuB6h3xQw4SUEw`), then promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #52](https://github.com/ankitkumarsingh1702/letsaimit/pull/52) (`f9d646c0406c3ae29cb82cd20b5e79e28013c01d`, Vercel `HLKYP7rK58qF2DFxoMPTzXJd4giS`). |
| Technical SEO fixes shipped | (1) **GSC Video schema errors (`Missing field 'uploadDate'`)**: added `uploadDate: schemaDate("2026-10-25T19:32:43+05:30")` (verified commit `32659a6` timestamp of `public/assets/football-film.mp4`) to `#football-film` `VideoObject` in `src/lib/seo.js` for `/` and `/programme/` and updated `tests/seo.test.js`. (2) **Legacy policy `.html` 404s**: added one-hop permanent `308` redirects in `vercel.json` (`/terms-and-conditions.html` → `/terms/`, `/refund-policy.html` → `/refunds/`, `/privacy-policy.html` → `/privacy/`) with `tests/vercelRouting.test.js` coverage. (3) **Internal link equity rebalance**: added a contextual **"Start coaching in Bengaluru"** `<section className="blog-further-reading">` inside `<main>` on all 36 blog guides (`src/pages/BlogArticle.jsx`) linking directly to `/programme/`, `/bengaluru/football-coaching/`, `/bengaluru/basketball-coaching/`, `/coach/`, and `/tools/kids-activity-planner/`; added `/tools/kids-activity-planner/` and `/resources/kids-sports-safety-checklist/` links to `src/components/Footer.jsx`; refreshed `deployment/discovery-baseline.json` for all `53` public indexable pages. |
| Automated checks | **711 / 711 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks**, **10 / 10 Playwright responsive blog/home typography checks**, production build (`59` routes, `53` public indexable, `0` orphans), and `6 / 6` CI + Vercel checks on PR #51 (after rerunning a Vite-port-race timeout on the duplicate PR run) and PR #52. |
| Live UAT & Production verification | Verified on both live targets (`https://uat.letsaimit.com` JS `/assets/index-BHmgpekt.js` and `https://letsaimit.com` JS `/assets/index-0HxpHb4q.js`): all three legacy `.html` URLs return `308` in one hop; `/` and `/programme/` include `"uploadDate":"2026-10-25T19:32:43+05:30"` in JSON-LD and both tool links in the Footer; blog HTML renders **"Start coaching in Bengaluru"** with all 5 target links. Confirmed strict environment isolation: UAT remains `noindex, follow` with UAT Supabase `nlgfcmywgwibvmbsgkox` and no production GA4; Production remains `index, follow` with Production Supabase `ktsrkjfysdqxangssrbf` + GA4 `G-59G8BK3LH9` and zero UAT references. Desktop (`1440×900`) live browser inspection confirmed zero console errors on `/tools/kids-activity-planner/` (interactive age pill update verified), `/resources/kids-sports-safety-checklist/`, and `/blogs/personal-trainer-and-physical-training-for-kids-bangalore/` (comparison table words intact with no mid-word split + new `"Start coaching in Bengaluru"` links visible). |
| Post-deploy indexing & GSC validation | `scripts/force-index.py --submit` verified `53/53` live production URLs (`liveVerified: true`, live `/discovery-manifest.json` equal to local build) and **IndexNow accepted `38/38` changed URLs** (`15` unchanged, `0` pending). In Google Search Console (`sc-domain:letsaimit.com`, `ankitkumarsingh97593@gmail.com`), clicked **Validate Fix** on **Enhancements → Videos → `Missing field 'uploadDate'`** (zero CAPTCHA); status transitioned immediately to **`Validation started`** (`Started: 17/12/2026`). Provider receipts and started validation confirm submission/recheck initiation only, not final crawl completion, rankings, or AI citations. |
| Backend & parity | Unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 17 December 2026 — Three Hyper-Local Bengaluru Corridor Pages (Sarjapur Road, Electronic City & Chandapura) (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorized target | Explicit user production instruction (`"4. Hyper-Local Corridor Landing Pages ... yes please kijiye ... and then deploy to prod and check ga4 and gsc"`). Shipped and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #53](https://github.com/ankitkumarsingh1702/letsaimit/pull/53) (`6831a0a2e3de4d54e67b880b7c0e8cc69afe2cdb`, Vercel `BkRqeaLFzs4WPs9C5e9b1Q4VcT14`), then promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #54](https://github.com/ankitkumarsingh1702/letsaimit/pull/54) (`5305d3fed3ff9d1315a230ec7d7973bc16438665`, Vercel `2kKwgia8M42mFv1EfEz5JYjrS3MW`). |
| Corridor pages shipped | Expanded public indexable inventory from **53 → 56 pages** (`62` prerendered routes, `0` orphans) in `src/features/locations/local-pages.js`, `src/features/locations/LocalCoaching.jsx` (`content.breadcrumb` support), `vercel.json` (`3` permanent `308` trailing-slash redirects), `tests/seo.test.js`, `tests/discovery.test.js`, and `deployment/discovery-baseline.json`: (1) `/bengaluru/sarjapur-road-kids-sports-coaching/` (embeds verified YouTube Short `8_t31rp6bQ0`, `6` contextual incoming links), (2) `/bengaluru/electronic-city-kids-sports-coaching/` (`5` contextual incoming links), and (3) `/bengaluru/chandapura-kids-sports-coaching/` (`5` contextual incoming links). Preserved truthful two-society service-area schema (`Nambiar Ellegenza` & `Nambiar Bellezea`, zero fabricated branches) and kept Coach Dhiraj's 4 U.S. Soccer certificates strictly scoped to football coaching. |
| Automated checks | **711 / 711 Node tests**, **13 / 13 Python indexing tests**, **68 / 68 asset checks**, production build (`62` routes, `56` public indexable, `0` orphans), and `6 / 6` CI + Vercel checks on PR #53 and PR #54. |
| Live UAT & Production verification | Verified on both live targets (`https://uat.letsaimit.com` JS `/assets/index-Dh7wQtzw.js` and `https://letsaimit.com` JS `/assets/index-DYEBR7ph.js`): all 3 corridor URLs return `308` redirects, HTTP `200`, `.md` HTTP `200`, `Service` + `FAQPage` + `BreadcrumbList` JSON-LD, and live `/sitemap.xml` (`56` URLs on Production). Confirmed strict environment isolation (UAT: `noindex, follow`, UAT Supabase `nlgfcmywgwibvmbsgkox`, no prod GA4; Production: `index, follow`, Production Supabase `ktsrkjfysdqxangssrbf` + GA4 `G-59G8BK3LH9`, zero UAT references). Desktop (`1440×900`) live inspection confirmed HTTP `200`, zero console errors, crisp breadcrumbs, corridor summary table, YouTube Short card, and working FAQ accordion across all 3 pages. |
| Post-deploy indexing, GSC & GA4 state | `scripts/force-index.py --submit` verified `56/56` live production URLs (`liveVerified: true`, live `/discovery-manifest.json` equal to local build) and **IndexNow accepted `3/3` new URLs** (`53` unchanged, `0` pending). In Google Search Console (`sc-domain:letsaimit.com`, `ankitkumarsingh97593@gmail.com`), resubmitting `https://letsaimit.com/sitemap.xml` returned **`Success`** (`Submitted: 17 Dec 2026`, `Last read: 17 Dec 2026`, **`56` discovered pages**, up from `53`). Live GSC Performance still ends at `14 Dec 2026` (`25` clicks / `1,135` impressions / `2.2%` CTR over 3 months; `6` clicks / `396` impressions over `8–14 Dec 2026` due to Google's normal 2–3 day reporting lag); Videos `Missing field 'uploadDate'` remains **`Validation Started`** (`17/12/2026`). Live GA4 (`LetsAimIt` `570594835` / `G-59G8BK3LH9`) shows `0` active users / `"No data received from your website yet."` at `04:45 IST` (deployed ~3 hours ago with strict opt-in consent banner and no synthetic click fabrication). |
| Backend & parity | Unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 17 December 2026 — Two New Public YouTube Shorts (`iOrWo1d4b30` & `1WCfnjcqM8k`) Published, Pinned & Embedded With `VideoObject` Schema (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| YouTube Studio publication (`UCrl5LdKJDFUJLRdHs8qN_iA`) | Configured exact SEO titles, descriptions, tags, audience (`No, it's not Made for Kids`), and published **Public** (`17 Dec 2026`, `Checks complete. No issues found.`, zero restrictions) on YouTube Studio + posted and **Pinned** channel-owner CTA comments (`@ankitkumarsingh5812`) on both live Shorts: (1) `https://www.youtube.com/shorts/iOrWo1d4b30` (`0:27`, *3 Simple Football Drills for Kids (Ages 5–14) \| Sarjapur Rd & Bangalore \| Coach Dhiraj #shorts*), (2) `https://www.youtube.com/shorts/1WCfnjcqM8k` (`0:27`, *5-Min Safe Warm-Up for Kids (Football & Basketball) \| Bangalore Parents Guide \| LetsAimIt #shorts*). Verified all four `i.ytimg.com` thumbnails (`oar2.jpg` & `hqdefault.jpg`) return HTTP `200`. |
| Website embeds & promotion | Shipped on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #55](https://github.com/ankitkumarsingh1702/letsaimit/pull/55) (`8c2908a31b32456ac34de4e82a4ad02e75f1db94`, Vercel `AGxxthzKQSe3Qoc79rHw8xVTNuNR`) and promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #56](https://github.com/ankitkumarsingh1702/letsaimit/pull/56) (`3711ef88b8e0ecee249c212fe479af13a6d073b6`, Vercel `ESJ7kvwPXUNPgDJmE8UJvAo7nkWK`). Added `FOOTBALL_DRILLS_SHORT` (`iOrWo1d4b30`) and `SAFE_WARMUP_SHORT` (`1WCfnjcqM8k`) in `src/data/youtubeShort.js`, embedded across 5 pages (`/blogs/football-dribbling-drills-for-kids/`, `/bengaluru/chandapura-kids-sports-coaching/`, `/blogs/warm-up-and-injury-prevention-kids-football-bangalore/`, `/bengaluru/basketball-coaching/`, `/bengaluru/electronic-city-kids-sports-coaching/`), added `youtubeShorts` array to `scripts/discovery.mjs` (`/.well-known/ai-catalog.json`), expanded `VideoObject` tests in `tests/seo.test.js`, and refreshed `deployment/discovery-baseline.json`. |
| Automated & live verification | **711 / 711 Node tests**, **13 / 13 indexing tests**, **68 / 68 assets**, `62`-route / `56`-public-page build (`0` orphans), and `6 / 6` CI + Vercel checks on PR #55 and PR #56. Verified live on both UAT (`/assets/index-DSCa9rmZ.js`, `noindex, follow`, UAT Supabase only, no prod GA4) and Production (`/assets/index-BDRYlw27.js`, `index, follow`, Production Supabase + GA4 `G-59G8BK3LH9` only): all 5 embedded pages return HTTP `200` with `VideoObject` JSON-LD and `YouTubeShortCard`, and `/.well-known/ai-catalog.json` lists all 3 live Shorts. `scripts/force-index.py --submit` verified `56/56` live URLs and **IndexNow accepted `5/5` changed URLs** (`51` unchanged, `0` pending). |
| GA4 ↔ Search Console link, Key Events & Custom Dimensions (`570594835`) | Linked Google Search Console domain property `letsaimit.com` (`sc-domain:letsaimit.com`) to GA4 property **LetsAimIt** (`570594835` / Web Stream `LetsAimIt Production`, `16566298155`, `G-59G8BK3LH9`) on `17 Dec 2026` (`LINK CREATED`) and verified the **Search Console** collection (`Queries`, `Google organic search traffic`, `Generative AI`) is `Published to all` in Reports Library. Registered all 7 codebase conversion events (`src/lib/analytics.js` `ALLOWED_EVENTS`) as **Key events**: `lead_saved`, `free_trial_click`, `enrol_click`, `whatsapp_click`, `call_click`, `society_enquiry_click`, `school_enquiry_click`. Added 2 Event-scoped **Custom dimensions** (`Page name` → `page_name`, `Form kind` → `form_kind`). Privacy guardrails preserved: Enhanced Measurement OFF, Google Signals OFF, User-Provided Data OFF, strict opt-in consent (`send_page_view: false`). |
| Backend & parity | Unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 17 December 2026 — Privacy-Safe Zero-PII GA4 `page_view` & Engagement Events (`video_play`, `planner_interact`, `checklist_print`) (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorized target | Explicit user production instruction (`"Enable page view. Enable every fucking thing that is helping and driving business outcome."`). Shipped and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #57](https://github.com/ankitkumarsingh1702/letsaimit/pull/57) (`358af0d0f5bcdc260003ce01bb4349630c4f6ac3`, Vercel `8FR8WwpU5G919J8VLYkMXs3xCz8j`), then promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #58](https://github.com/ankitkumarsingh1702/letsaimit/pull/58) (`2ba1ffa8fbbef90c1a8a7567ce47efa1e7d60217`, Vercel `377EPGjE2YFVR54D5fTirqfZd7y6`). |
| Analytics & privacy contract | Updated `src/lib/analytics.js` (`trackPageView` + `page_view`, `video_play`, `planner_interact`, `checklist_print`), `src/App.jsx` (calls `trackPageView(page)` on SPA transitions), `src/pages/KidsActivityPlanner.jsx` & `src/pages/KidsSafetyChecklist.jsx` (`data-action="print"`), Playwright no-analytics stubs, and `tests/analytics.test.js`. Strictly restricts `page_view` to allowlisted public routes (`PUBLIC_PAGES` + `/register/` + `/404/`), excludes private workspaces (`admin`, `parent`, `coaching`, `signin`), omits query strings/referrers/PII, and retains `allow_google_signals: false`, `allow_ad_personalization_signals: false`, and opt-in consent per `/privacy/`. |
| Automated & live verification | **711 / 711 Node tests**, **13 / 13 indexing tests**, **68 / 68 assets**, `62`-route / `56`-public-page build (`0` orphans), and `6 / 6` CI + Vercel checks on PR #57 and PR #58. Verified live UAT bundle `/assets/index-D54zWf2S.js` (`noindex, follow`, UAT Supabase only, zero prod GA4) and live Production bundle `/assets/index-C7JCfBEI.js` (`index, follow`, Production Supabase `ktsrkjfysdqxangssrbf` + GA4 `G-59G8BK3LH9` + `page_view`/`video_play`/`planner_interact`/`checklist_print`, zero UAT references). |
| Backend & parity | Unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 17 December 2026 — Citywide Bengaluru Expansion Corridors (6 New Pages: `56 → 62`) & Answer-First GEO Blocks + Live GA4 Realtime Verification (UAT & Production)

| Boundary | Verified evidence |
| --- | --- |
| Authorized target | Explicit user production instruction (`"we should be present in all the locations"`). Shipped and verified on **UAT** (`uat` → `https://uat.letsaimit.com`) via [PR #59](https://github.com/ankitkumarsingh1702/letsaimit/pull/59) (`00108602c0419c8ee67f95644c26ac016137e81e`, Vercel `4TDGwozzUH7N5Kdpdm4cbyt6BQod`), then promoted identically to **Production** (`main` → `https://letsaimit.com`) via [PR #60](https://github.com/ankitkumarsingh1702/letsaimit/pull/60) (`3ee4f5163454d6176ee1edcca7190e65b40ebf5f`, Vercel `BB7XJoYaedDDkg9jveqwiNJh65bf`). |
| Citywide Bengaluru coverage (`56 → 62` pages) | Added `src/features/locations/bengaluru-corridors.js` (6 truthful society-launch & expansion corridor pages, zero fabricated walk-in branches), `SocietyButton` in `src/components/ui.jsx`, `.local-quick-answer` Answer-First GEO/passage card (`SpeakableSpecification`) + dual Society/Trial CTAs in `src/features/locations/LocalCoaching.jsx` & `locations.css`, citywide corridor links in `src/pages/Societies.jsx` & `src/features/locations/local-pages.js`, `6` permanent `308` redirects in `vercel.json`, and refreshed `deployment/discovery-baseline.json` (`62` public pages, `68` prerendered routes, `0` orphans): `/bengaluru/whitefield-kids-sports-coaching/`, `/bengaluru/hsr-bellandur-kids-sports-coaching/`, `/bengaluru/indiranagar-koramangala-kids-sports-coaching/`, `/bengaluru/jp-nagar-bannerghatta-kids-sports-coaching/`, `/bengaluru/jayanagar-banashankari-kids-sports-coaching/`, `/bengaluru/hebbal-yelahanka-kids-sports-coaching/`. Every new corridor includes `Service`, `FAQPage`, `BreadcrumbList`, and an embedded live YouTube Short (`VideoObject`). |
| Automated & live verification | **711 / 711 Node tests**, **13 / 13 indexing tests**, **68 / 68 assets**, `68`-route / `62`-public-page build (`0` orphans), and `6 / 6` CI + Vercel checks on PR #59 and PR #60. Verified live on both UAT (`/assets/index-6X6-6e6z.js`, `noindex, follow`, UAT Supabase only, no prod GA4) and Production (`/assets/index-BwO7lBN3.js`, `index, follow`, Production Supabase + GA4 `G-59G8BK3LH9` + `page_view`, zero UAT): all 6 new corridors return `308` redirect, HTTP `200`, `.md` `200`, Answer-First card, `VideoObject`, `FAQPage`, `data-action="society"`, and `4–7` contextual incoming links each. Desktop (`1440×900`) live inspection of `/bengaluru/whitefield-kids-sports-coaching/` passed with HTTP `200`, `0` console errors, clean breadcrumb, dual CTAs, Answer-First box, table, YouTube Short card, and working FAQ accordion. |
| Post-deploy indexing & GA4 Realtime proof | `scripts/force-index.py --submit` verified `62/62` live production URLs (`liveVerified: true`, live `/discovery-manifest.json` equal to local build) and **IndexNow accepted `7/7` new/changed URLs** (`55` unchanged, `0` pending). In Google Search Console (`sc-domain:letsaimit.com`), resubmitting `https://letsaimit.com/sitemap.xml` returned **`Success`** (`Submitted & Last read: 17 Dec 2026`, **`62` discovered pages**, up from `56`). Live GA4 Realtime end-to-end verification (`G-59G8BK3LH9` / Property `570594835`) confirmed pre-consent `0` hits and post-consent HTTP `204` `g/collect` ingestion displaying live `page_view` (`4`), `planner_interact` (`2`), `video_play` (`1`), and custom dimension `page_name` (`tool-activity-planner`, `local-sarjapur-road`) with zero PII and zero Supabase form submissions. |
| Backend & parity | Unchanged `backendArtifactDigest` (`b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`; `30` migrations, `5` functions). No database, OAuth, secret, email sender, or billing changes. |

## 18 December 2026 — Parent Onboarding Readiness Audit and Staged Corrections

| Boundary | Verified evidence |
| --- | --- |
| Current deployed source | Independently read actual READY aliases: production `dpl_BB7XJoYaedDDkg9jveqwiNJh65bf` at `3ee4f5163454d6176ee1edcca7190e65b40ebf5f`; UAT `dpl_72R1Jur5gUut6og8LDWA9Xu82jye` at `b172735956de43e379b135e2f5967c3ab38b9931`. Their only source difference is documentation. No release performed by this audit. |
| Real local Chrome | Both requested Google accounts verified on their own Gmail header/profile surfaces. Fresh production Owner and UAT parent sign-out → real LetsAimIt Google chooser → exact personal account → separate target callback → intended workspace passed. Existing work-account parent invoice showed ₹1 Paid / ₹0 Pending and persisted after reload; personal-account parent billing remained empty. No authentication handoff was needed. No console warnings/errors on tested app tabs. |
| Live public smoke | Both targets × 12 routes × 1440×900 / 390×844: 48 HTTP200 meaningful screens, zero overflow, runtime/console errors or broken loaded images. Correct separate backend bundles; production analytics absent on UAT. No mutation requests. Public trial validation/close passed. Production registration exposed the first-visit defect below; UAT analytics is unconfigured, so its registration passed. |
| Registration correction, staged for both | At maximum scroll, production's unchosen fixed analytics panel completely covered the primary registration action on desktop and mobile. Code `5c96085` renders the preference panel in normal flow beneath `/register/` only; public-page placement and affirmative opt-in stay intact. Five added mounted scenarios cover details/review actions at desktop/mobile/200% text, native invalid-form guards, unchecked consents and explicit analytics yes/no behavior. Reverting only the App prop reproduced the exact live overlap; restoring it passed all 37 registration scenarios. No extra product processing, AI, identity, consent or fee stage. |
| Development dependency correction | Source `dfd518ac7d2bfc53e9aa7656a71f74d0967b9291` pins Vite 8.3.7 and its required lockfile subtree for [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). The advisory concerns network-exposed development servers; production serves static `dist`. `npm audit` reports zero known vulnerabilities after the patch. |
| Automated evidence | Baseline 711 Node tests and 130 mounted browser scenarios + one scope check passed. After both corrections: 711 Node tests, **135 mounted browser scenarios + one scope-isolation check**, build/prerender, 68 assets and 13 indexing checks passed. Final browser run captured 189 synthetic screenshot/measurement artifacts and no failure/runtime-error/warning lines. Mocks cover financial/email/destructive boundaries; these are not fresh live charges, sent mail or account deletions. |
| Native backend, fresh SELECT-only | All eight captures confirmed `transaction_read_only=on`. Production's 28 table/RLS/grant contracts, seven policies and 130 database function contracts exactly match the 30-migration source. Both targets: four expected active minute crons and 1440 successful runs per job/24h, billing/notification/manual Gmail/parent attendance enabled, interactive attendance paused, ten required secret setting names present. Setting presence is not a new credential-validity check. No current notification backlog; no production billing failure in 24h. |
| Existing financial/data state | Production has six active owned requests: one accepted quoted enrolment, one pending enrolment and four pending trials. One existing active account/invoice has ₹1 captured / ₹0 outstanding; live Chrome identifies the accepted student as a test record. These totals are not real-customer reconciliation. UAT retains one historical failed reconciliation in 24h with current backoffs zero and subsequent successful invoice checks, plus documented validator body drift and private/service-only extra objects. Historical unapplied webhook receipts do not establish a fresh delivery failure. |
| Customer onboarding boundary | Existing parents require their own Google identity, enrolment and affirmative consent; sign-in alone does not claim older requests. Acceptance creates the first invoice immediately. The authoritative roster, agreed fees, paid-through periods and offline receipts must be reconciled before approving already-paid parents. Accessible Drive search did not identify that roster. No import, fabricated payment, test-data purge, fee approval, worker call, outgoing mail/WhatsApp or payment was performed. |
| User-supplied Razorpay source follow-up | User supplied the open live Razorpay dashboard. Native UI verified exact requested personal login and LetsAimIt merchant. Year-to-date1Jan–18Dec2026: six captured payments totalling₹10,104; all six customers and ten invoices read without pagination gaps. Ten exact invoice receipts independently matched once across the targets using two additional SELECT-only transactions: UAT nine (three₹1 paid, six unpaid₹12,004); production one₹1 paid/₹0 outstanding. The older₹10,000/₹100 captures have no local invoice/webhook match on either target. A two-child payment comment and phone/customer match do not establish covered months, per-child fees, Google ownership or consent; the missing allocation/period/email details were requested, without importing or charging. Both webhook URLs Enabled/nine events, production detail confirms all required event names. No provider secret exposed/edited or live dispatch/payment attempted. Private mapping stays outside Git; sanitized native map at `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-18/razorpay-reconciliation/`. |
| Reviewable correction | Draft [PR#61](https://github.com/ankitkumarsingh1702/letsaimit/pull/61) targets `uat`; six checks passed on documentation descendant `d63387b` of the tested runnable source `dfd518a`: two full regression jobs, GitGuardian, both Vercel previews and preview comments. The later Razorpay evidence-only documentation does not change runnable source. Explicit application-release instruction requested separately; no UAT/main merge or alias promotion by this audit. |
| Promotion state and evidence | Corrections are **staged for both**, with no backend/configuration changes. UAT and production application promotion remain pending the explicit release instruction. Outside-repository evidence: `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-18/` (`LIVE-AUTH-AND-DEPLOYMENTS.json`, `runtime/`, `live-public/`, `browser-tests/`, final test logs and `ONBOARDING-RUNBOOK.md`). Local/mocked correction evidence is separate from the current live defect. |

## 18 December 2026 — Parent Registration Fix and Vite Patch Released Through UAT to Production

| Boundary | Verified release checkpoint |
| --- | --- |
| Authorization and source | User explicitly authorized PR #61 merge, UAT verification and production promotion, with notice before sending mail. [PR #61](https://github.com/ankitkumarsingh1702/letsaimit/pull/61) merged to `uat` as `324a11e425f522bc938b1e67b6003de8bf2f37f7`. After UAT live checks and CI passed, [PR #62](https://github.com/ankitkumarsingh1702/letsaimit/pull/62) merged to `main` as `e9ab5deb4a6c9eb63293a6dd4e5c75362f2d9568`. Both source trees are exactly `2b6ecbd9bf51ea5131e1634b55becbd0ddfb59d5`; no independent production implementation or omitted tests. |
| Separate READY deployments | UAT alias `https://uat.letsaimit.com` independently resolved to `dpl_5rABN4EVESdVYTAbyw7zhnPy3CQS`, source `324a11e`. Production alias `https://letsaimit.com` independently resolved to production-target `dpl_D4QGCDJ3zcorXmAbA6xBG4fZHaYH`, source `e9ab5de`. Production was rebuilt with production configuration. Loaded JS was UAT `index-CIMdxFu0.js` (UAT backend only, no production GA4) and production `index-4dba7bB7.js` (production backend and GA4 only, no UAT). |
| Hosted desktop/mobile proof | Per target, 12 routes at 1440×900 and 390×844: **48/48 route checks and 8/8 safe registration/trial interactions passed**. No console/page errors, horizontal overflow, broken loaded images, attempted mutations or analytics requests before consent. UAT pages remain noindex. On production first visits, the unchosen analytics panel is normal-flow/static with `data-inline=true`; the registration CTA receives native pointer input at three points, and clicking it produces eight required-field errors without saving. Desktop action bottom 670.89px / panel top 742.89px; mobile action bottom 601.83px / panel top 673.83px. Preferences remain unset. |
| Real Google and retained data | Actual local Chrome, exact approved personal account: fresh sign-out → real LetsAimIt Google chooser → separate target callback → intended parent route passed on each release. Existing UAT accepted trial remained visible; personal parent billing remained empty on both. Admin authorization and existing invoice totals remained correct: UAT nine invoices / ₹3 captured / ₹12,004 outstanding; production one invoice / ₹1 captured / ₹0 outstanding. No app console warnings/errors. These are existing operator/test records, not new customer onboarding. |
| Automated and backend gates | Both PRs' six CI/Vercel checks passed; UAT merge CI `50261344805` and production promotion PR CI `50262125360` passed. Tested runnable source retains **711 Node tests, 135 mounted browser scenarios plus one isolation check, build, 68 assets, 13 indexing tests and zero known dependency vulnerabilities**. No backend/configuration delta: 30 migrations, five Edge functions and digest `b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`. Fresh SELECT-only release preflight found no current production queue/configuration blocker; no migrations, credential saves or worker calls were needed. |
| Preserved boundaries and limits | Google/Gmail configuration, target-specific data/secrets/routing, identity/current-membership checks, parent consent and fee/invoice contracts remain unchanged. No new registration, fee decision, payment, refund, purge, outgoing email/WhatsApp or fresh delivery was triggered. Financial/email/destructive success cases remain mocked test evidence. Existing-parent payment allocation, covered periods and intended Google emails remain unresolved separately; software deployment does not fabricate ownership or mark historical receipts paid. |
| Evidence and documentation alignment | Release artifacts outside Git: `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-18/release/` (`UAT-DEPLOYMENT.json`, `PRODUCTION-DEPLOYMENT.json`, `PR62-GATES.json`, `SUMMARY.json`, `uat/`, `production/`, `preflight/`). A documentation-only follow-up aligns the ledger through normal authorized fast-forward pushes; it changes no runnable source. Final per-target alias/source and unchanged-runtime readbacks belong in `FINAL-PROVENANCE.json`, separate from these release-checkpoint journeys. |


## 18 December 2026 — Consented GA4 Acquisition Attribution and Basketball Search Snippet

| Boundary | Verified release checkpoint |
| --- | --- |
| Authorization and source | User explicitly requested GA4 attribution and basketball CTR improvements, retaining privacy/consent, verified on UAT before production. Implementation `9a35223`, privacy disclosure `6d61ea1`, reviewed discovery baseline `11c12c9`; [PR #63](https://github.com/ankitkumarsingh1702/letsaimit/pull/63) merged to UAT at `b3279552b3cfe35e74ffb46a6cb8a00d3a90dc67`. After UAT verification and all six promotion checks passed, [PR #64](https://github.com/ankitkumarsingh1702/letsaimit/pull/64) merged to production at `80ffdf5633392000378cb05eea6dc0523b689f40`. The initial implementation/UAT/production source trees were exactly `15753edd7a451c1ed21397613d9d970adaa4b13c`; the later actual-SDK correction below supersedes that runtime checkpoint. |
| Consented acquisition contract | The existing GA4 property/stream is retained. Only recognised HTTPS platform origins and finite source/medium/campaign labels are derived once at consent time and kept in memory. No raw UTM values, referrer paths/queries, arbitrary hostnames, click IDs or form values are copied. Canonical route metadata replaces visitor-controlled paths/titles; unknown paths use `/404/`. No script/acquisition capture before affirmative consent; GPC overrides collection. Current private routes pause the already-loaded tag with `ga-disable`; public navigation resumes only under the retained consent. Analytics storage is granted after consent; advertising storage, user data and personalisation are explicitly denied. The public notice now discloses analytics cookies/device information and limited attribution. |
| Basketball intent and baseline | Before release, the 19 Nov–16 Dec GSC page report showed 336 impressions / one click / 0.3% CTR / average position 8.9. The new 54-character pre-brand title leads with “Basketball Coaching for Kids in Bangalore”, with a 144-character description covering ages 5–14, Sarjapur Road/Chandapura, beginners and a free-trial request. Hero and five visible/schema/Markdown FAQs preserve two real communities, timing/access/fee confirmation and football-only credential scope. Copy improvements are deployed behavior, not proof of CTR uplift; subsequent comparable GSC data is required. |
| Automated and independent review | 716 Node tests, 135 existing mounted browser scenarios plus one scope-isolation check and 17 new real-App analytics scenarios passed locally. The new fixture intercepts the fake Google script and disables Supabase: consent/decline/GPC, four private routes, sanitised referrals/campaigns, unsafe/duplicate inputs, canonical 404, SPA pause/resume and desktop/mobile layout are exercised without real collection or writes. Production discovery build retains 62 public pages, 68 assets and 13 indexing tests pass. All six CI/Vercel checks passed on each PR. Independent review verified HTML/social metadata, Service/FAQ schema, Markdown and truthful privacy/basketball copy. |
| UAT target and live verification | READY deployment `dpl_8n4FQXJoiYYRsAg3aJ2qzqS7Pzf7`, source `b327955`, serves `https://uat.letsaimit.com`. Live bundle `/assets/index-Cfk8oFuT.js` uses UAT Supabase only and has no production GA ID. New snippet/privacy/Markdown, UAT canonical/noindex, 62-page manifest and empty staging sitemap verified. Native Chrome at 1470px and 390px showed no horizontal overflow or console errors/warnings; fee FAQ expands correctly, zero analytics requests, viewport restored. UAT does not send synthetic events to production GA4. |
| Initial SDK finding and correction | Initial production native wire verification at `80ffdf5` caught an extra automatic page-view before the intended safe manual event. Only synthetic QA values were used. The automatic event carried the raw dummy landing query; the manual event was canonical. This was not accepted as verified privacy. Correction `58b6526` installs global `send_page_view:false`, canonical metadata and advertising restrictions **before** `gtag("js")`; `c705ad1` adds an optional current official Google SDK fixture. [PR #65](https://github.com/ankitkumarsingh1702/letsaimit/pull/65), all six checks passed, merged to UAT at `8e534adf4cce97ef2fa294c3625d4439b17f6182` (tree `643f69795ff98843967055c6ed436b5599a73ceb`). After corrected UAT verification and all six checks passed, [PR #66](https://github.com/ankitkumarsingh1702/letsaimit/pull/66) merged to production at `313db9d41c679391309d7e201f16ac5a4626f432`. Both corrected release source trees are exactly `643f69795ff98843967055c6ed436b5599a73ceb`. |
| Actual SDK regression proof | The downloaded official SDK executes in two isolated mounted cases (approved campaign; unsafe/PII campaign), with every collection request intercepted and fulfilled before transmission. Both pass: exactly **one** page-view, canonical URL, approved campaign or no campaign, no unsafe query markers in the full URL/body, `npa=1` and `gcs=G101`. No real analytics identifiers are written to artifacts. Default offline consent/private-route cases remain 17/17; corrected Node suite remains 716/716. |
| Corrected UAT proof | READY deployment `dpl_5tt1wMTbdqfytXCzimbBhjPqs7y7`, source `8e534ad`, independently assigned `uat.letsaimit.com`. Bundle `/assets/index-dBY0EMTA.js` contains the pre-SDK defaults and correct isolated backend/no production GA ID. HTTP snippet/privacy/Markdown/canonical/noindex/manifest/sitemap checks passed. Native Chrome desktop and 390px mobile: zero analytics scripts/requests, no overflow or console warnings/errors; viewport restored. |
| Corrected production proof | READY production deployment `dpl_HwtBMPtLCfEKpLws5djynA9Q9Uk6`, source `313db9d`, independently assigned `letsaimit.com`. Rebuilt production bundle `/assets/index-DDLXmsgM.js` has the production backend/GA ID only and the pre-SDK defaults. All HTTP content/canonical/privacy/discovery checks passed. Native opted-in Chrome reload using dummy query markers emitted **exactly one** canonical `page_view`, approved `letsaimit / referral / seo-attribution-check`, empty referrer, `gcs=G101`, `npa=1`, HTTP **204**, no raw dummy email/UTM-content markers. Native full navigation to `/parent/` emitted **zero** analytics requests; browser Back restored from BFCache without a fresh hit (live SPA resumption is not claimed). Separate existing personal-profile choice remained unmodified and loaded zero analytics scripts. Production 390px mobile has no overflow or console warnings/errors; viewport restored. |
| Discovery receipt | Post-content-release IndexNow accepted both changed URLs (60 unchanged, zero pending) after live manifest verification. Native Search Console, exact requested personal Google account, resubmitted `https://letsaimit.com/sitemap.xml`: “Sitemap submitted successfully”; Submitted/Last read **18 Dec 2026**, **Success**, **62** discovered pages. Notification acceptance does not guarantee indexing or CTR improvement. |
| Backend and boundaries | Source parity plan retains 30 migrations, five functions and backend digest `b023c6792f356aede7ceb6161bbcd381f1bc10a486e2c06bb515a8e6ccda96ae`. No database, OAuth, sender, credentials, billing or business-record changes. No customer registration, fee action, payment, refund, email or WhatsApp dispatch is part of this release. Historical Direct traffic cannot be reconstructed; synthetic QA is distinct from customer activity. |
| Evidence | Outside-repository artifacts: `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-18/ga4-basketball-release/` (tests/build logs, PR gate snapshots, live target manifests, browser proof and discovery receipts). Final documentation-only source/alias alignment is recorded separately from the tested runnable release. |

## 19 December 2026 — Cloud GA4/CTR Monitor Prepared

| Boundary | Current evidence |
| --- | --- |
| Authorized scope | User requested migration of the existing GA4/basketball CTR monitor to Supabase Edge Functions so checks/reports continue with the Mac off, preserving frugality/privacy. User selected weekly email to all current approved application admins. Production currently has four approved admins. Existing desktop heartbeat remains active until cloud verification and cutover. |
| Source and deterministic flow | One dedicated `analytics-monitor` function, private Cron/Vault state and fixed Google read-only retrievals. Exact-page GSC aggregates plus a date-only property freshness probe distinguish zero activity from reporting lag; GA4 uses session source/medium/campaign and exact landing-page filtering. No model calls, browser-token extraction, raw queries, visitor IDs or form data. Baseline 4–17 Dec, observation 19 Dec–1 Jan, weekly 26 Dec/2 Jan and bounded reconciliation through 5 Jan. |
| Prepared for both targets | New ordered migrations `20261218191451` and `20261218194253`, six total Edge functions, separate target monitor bearers and reporting credentials. Private RLS state, three-attempt leases, per-current-admin deduplication, prepare/begin membership checks, uncertain SMTP quarantine and 90-day SQL retention. Collection/delivery default OFF; UAT delivery remains OFF. Existing Google sign-in scopes and SMTP configuration stay intact. |
| Local and independent verification | Full Node suite **767/767** passed, including full-chain fresh acceptance for 32 migrations/32 tables; production build/prerender, 68 assets and 13 indexing checks passed. Independent review found and corrected two regressions in `50208c98b72a32bce1fe1ccdd930b5db53bfc633`: expired pre-SMTP processing now retries with a fresh lease within three attempts, while expired sending remains quarantined; GA4 issue predicates exclude historical baseline rows. All six CI/Vercel checks passed on that runnable source. No public content/discovery change. Financial/email boundaries are mocked; no live email sent. |
| Native access and exact Google gap | Supabase native access succeeds on both ACTIVE_HEALTHY Mumbai targets with Cron/pg_net/Vault. The unrelated work-account gcloud/ADC identity was not reused. After the user's explicit scoped approval, created separate enabled `letsaimit-monitor-uat@letsaimit-uat-20261109.iam.gserviceaccount.com` and `letsaimit-monitor-prod@letsaimit-prod-20261119.iam.gserviceaccount.com`, with no project IAM roles; enabled Analytics Data and Search Console APIs in each project. Keys saved to the respective Supabase secret; native SHA256 readback matches canonical JSON and retained worker bearer on both. Both issue legitimate read-only tokens. Actual report probes on both still return `provider_forbidden`. On the exact authenticated personal Google account, GA4 property-level Add rejects both as “This email doesn't match a Google Account”; GSC Restricted Add rejects “Failed to add user: email not found”. These are actual provider resource-grant/recognition failures, not missing login or invalid keys. No resource grant is claimed. Current billing tier is not inferred from historical Free/Nano evidence. |
| Live prepared state | Draft [PR #67](https://github.com/ankitkumarsingh1702/letsaimit/pull/67); runtime source `50208c98b72a32bce1fe1ccdd930b5db53bfc633`. Applied only the two new ordered migrations to both targets, leaving historical migration history unchanged. `analytics-monitor` ACTIVE **version 2** on UAT (`814d6c5a-9abf-423a-b840-e4cb2887e69d`) and production (`6f7ca8dc-bb83-45b7-95e8-813bc46e2cc1`), with dedicated bearer guards. Invalid bearer HTTP401; correct bearer HTTP200 with zero collection/mail. Vault URL+bearer digests match; four private tables have RLS, anon/auth worker claims denied, service-role owner history denied. Follow-up report-claim definition hash matches on both. Both collection and delivery remain **OFF**. No actual provider snapshot, enabled scheduled collection, report delivery, cloud cutover or website-source promotion is claimed. |
| Actual scheduler evidence | UAT temporary Cron job 7 ran the normal disabled wake helper once, run 221395 at `2026-12-18 19:57:00 UTC`, then was removed and absence verified. Regular jobs/schedules and helper hash unchanged; runs/snapshots/reports remain zero. This proves server-side Cron execution of the disabled guard, which intentionally exits before pg_net; it does not establish enabled Cron→Edge→Google ingestion. Regular Cron is UTC/GMT: monitor `30 3,5,7 * * *` (09:00/11:00/13:00 IST), retention `0 4 * * *`. |
| Advisor and cutover status | Native security advisors pass with zero errors on both; 33 warnings each. The monitor's authenticated SECURITY DEFINER owner-history bridge is intentional, current Google owner constrained, anon/service-role denied and negative-tested; remaining warnings concern existing objects/configuration. The desktop heartbeat stays ACTIVE as a temporary fallback and retries the already approved scoped Google grants at the next 09:00 IST check. Production email remains OFF; notify the user before enabling all-current-admin weekly dispatch after actual UAT and production cloud verification. |
| Evidence | `/Users/ankit.kumar/Desktop/LetsAimIt-audit-2026-12-19/ctr-monitor/` retains sanitized tests, build, source plans and earlier Realtime evidence. Private credentials/operator files stay outside Git and public output. |


## 19 December 2026 — Production Google Reporting Access Restored

| Boundary | Verified evidence |
| --- | --- |
| Approved production scope | User explicitly approved the official Google Admin API attempt, then the separate private production GSC owner connection with offline read-only Search Console and basic identity. Production activation is authorized; UAT delivery remains OFF and is not given the owner's reporting credential. |
| GA4 actual grant | Official Admin API returned HTTP200 creating the production service-account property binding with Viewer, no-cost-data and no-revenue-data roles. Actual native GA4 report succeeds for property570594835. Temporary operator management permission was not stored in the worker. |
| GSC actual connection | Search Console still rejects the new service-account identity. Dedicated Web client in the existing production Google project uses only a one-time localhost callback; verified External In production status. Exact personal owner consent, Google's signed identity/audience/issuer/nonce, exact three approved scopes, fresh offline refresh and actual LetsAimIt site/report HTTP200 verified before private save. Production-only Edge secret saved with native SHA256 readback match. Customer sign-in and existing shared client unchanged. |
| Runtime and privacy | The optional owner grant feeds only the two existing fixed GSC aggregate reads. All GA4 pages retain the service account. Absent owner setting preserves compatibility; explicit invalid configuration fails closed without silent fallback. No new analysis, customer scopes, userinfo call, database objects or migration. Credentials and private source paths remain outside Git. Refresh access persists until revoked; January5 external-wake stop does not revoke credentials. |
| Direct aggregate probe | Both provider statuses OK. Exact basketball baseline4–17Dec:235 impressions,0clicks,0%CTR, average position9.1447; finalized GSC data through18Dec. Observation19Dec–1Jan has no finalized coverage yet. Conservative GA4 query through15Dec returned0rows; this is not a count of all current customers or evidence of improved attribution/CTR. |
| Source checks | 780 Node tests passed before final parity metadata/log-signature edits; final focused runtime/parity48tests and pinned Deno2.9.6 frozen entry check passed. Full final checks, actual deployed source/version and scheduled activation are recorded below after execution. |
| Previous deployment reconciled | Production ACTIVE version3 was downloaded and all10 readable runtime/config files matched runtime50208c9 byte-for-byte; unbundle did not expose the lockfile. The earlier version2 preparation record is historical. No functional source drift found; version timestamps alone do not explain the increment. |
| Existing manual email | Separately authorized production status report was accepted by Gmail and verified in Sent on19Dec21:39IST to the then-current four admins. It truthfully described the then-blocked cloud state. This is distinct from an enabled or sent scheduled weekly report. |


## 19 December 2026 — Production Cloud Monitor Activated

| Boundary | Verified live evidence |
| --- | --- |
| Tested source and promotion | Runtime source `b65a6166195d29d6539343a014a4250ab9974e79` passed all six CI/Vercel checks and merged through [PR #67](https://github.com/ankitkumarsingh1702/letsaimit/pull/67) to UAT at `5e880cc772a5275cd010f6f472764a5137d53c12`. All six promotion checks passed; [PR #68](https://github.com/ankitkumarsingh1702/letsaimit/pull/68) merged to production at `d080f150dbce238c9ef0314be83531369d272627`. Both release trees exactly match `6fb137a0f12da0d94c577014b8379076e51ffbff`. No independent production implementation. |
| Final automated verification | **780/780 Node tests**, pinned Deno2.9.6 frozen entry check, production build and **68/68 assets** passed. Both PRs' CI also passed the full mounted browser and indexing checks. The final metadata spelling correction passed the nearest six parity tests; it changed no runtime. The generic-entropy scanner's public-project-ID metadata finding was removed from the unmerged commit series without disabling scanner coverage; final checks pass. |
| Actual Edge source and inventory | UAT ACTIVE **v4**, production ACTIVE **v5**, dedicated bearer verification. All **11** readable downloaded source/config files on each target match the tested source byte-for-byte. Native download omits the lockfile, so deployed lock artifact readback is not claimed; frozen source checking passed. Deterministic source inventory:32 migrations,6 functions, backend digest `b5a22e81f79d175630fa57b1e7fbf2fd2602997cd5e80d1b593c8ade58d2d06e`. The two ordered monitor migrations remain applied on both; no historical replay or fabricated migration history. |
| Scheduled production collection | Real production Cron job7/run172685 completed at **17:26:00 UTC**. One-time private test instrumentation used an explicit REPEATABLE READ transaction around the unchanged wake helper and captured only the newly queued exact-endpoint request ID/correlation/time. Request86018 and correlation `270245e2-cd9f-4c30-b866-ac6416769e8f` match the pg_net **HTTP200** Edge result: collected1, providersOk2, reportsQueued0, sent0, failed0, unconfirmed0. This is same-transaction queue proof, **not scheduler-log proof**. No browser/CLI management credential extraction was required. |
| Durable state and cleanup | The first daily run succeeded on attempt1 and saved one **2772-byte** private aggregate snapshot at17:26:03UTC. GSC/GA4 status and public health all OK; basketballHTTP200, canonical/robots/sitemap checks pass. Temporary Cron and private proof table were removed and absence verified. Normal schedules/helper hash and worker/table guards stayed unchanged. A subsequent ordinary helper wake queued0 requests; durable runs/snapshots remained1/1 and reports0. No business/test registration rows or synthetic analytics traffic. |
| Live production delivery | Collection **ON**, weekly delivery **ON** at **17:26:41UTC**, current approved admins **4**. Native readback confirms the exact production origin, fixed window and settings. Recipients derive from current `allowed_admins`; membership is rechecked before send. Existing Gmail SMTP preserved. First weekly reports are due **26Dec** and **2Jan**; none was due or sent during activation. SMTP configuration presence and mocks are not a fresh SMTP AUTH or future inbox-delivery proof. The earlier accepted manual Gmail report is separate. UAT collection/mail remain OFF; no owner OAuth credential copied there. |
| Mac-independent schedule and limits | Normal cloud Cron stays09:00IST with11:00/13:00 recovery;90-day SQL retention remains active. Observation19Dec–1Jan and final reconciliation through5Jan remain fixed. The obsolete desktop heartbeat was deleted through the native automation tool after cloud/storage/delivery verification. Cloud code detects and reports issues deterministically; it is not an autonomous source-edit/deploy agent. Google refresh credentials persist until revoked; external-wake hard stop does not revoke them. |
| Current metrics and privacy | Exact-page baseline4–17Dec is235 impressions,0clicks,0%CTR, average position9.1447, all14days finalized. GSC finalized through18Dec; the new observation window has no finalized coverage yet. GA4's conservative query through15Dec succeeds with0aggregate rows and remains provisional; it is not a current visitor/customer count. No uplift or reconstructed historical attribution is claimed. Consent, GPC, private-route suppression and customer OAuth stay intact; aggregates only, no raw queries/visitor IDs, extra AI or added reporting service. |
| Website verification | UAT READY `dpl_Ajyutn32gmnXA7dXNoqEgnqDohiT` serves the tested merge. Home/basketball/privacyHTTP200, exact UAT canonicals/noindex, empty staging sitemap; served bundles contain UAT backend only and no production GA ID. Production READY `dpl_He3jacFs67j5kiW5nHgiWDCfn83s` serves `d080f150dbce238c9ef0314be83531369d272627` at `letsaimit.com`/`www.letsaimit.com`. Static smoke at17:34:25UTC: all three pagesHTTP200, exact production canonicals/indexing controls, valid62-URL production sitemap, production backend/GAID only and no UAT references. No JavaScript or analytics events executed. |
| Evidence | Sanitized scheduled proof, delivery activation, source comparisons, idempotency, source plan and live target HTTP artifacts are retained in the outside-repository audit directory. Historical prepared/OFF entries above describe their capture times and are superseded by this activation record. Private credential values and original private source paths remain outside Git. |

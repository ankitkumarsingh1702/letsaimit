# Consulting website deployment

Public URL: https://consulting.letsaimit.com

The stable release branch is `consulting`. Create feature branches from it,
open pull requests targeting `consulting`, and merge after the portfolio checks
pass. The existing Vercel project `letsaimit` maps the custom hostname to that
branch. Do not promote this deployment to the coaching project's production
environment.

The editable React/Vite app is in `consulting-site/`. The branch-specific root
`vercel.json` installs its lockfile, builds/prerenders it, verifies the preserved
body/assets, runs its interaction/hydration tests and publishes only its `dist`.
The coaching app's root API entry is intentionally absent on this branch so the
consulting deployment does not expose its health worker. The consulting contact form uses the same target-specific Supabase backend and
existing Gmail/admin-notification worker. Only its public publishable key enters
the browser. Private worker/SMTP credentials stay in Supabase provider settings.

Local verification, from the repository root:

```sh
npm ci --prefix consulting-site
npm --prefix consulting-site run build
npm --prefix consulting-site run verify
npm --prefix consulting-site test
```

The imported app's README and reference/docs describe the original ZIP export;
the consulting origin in its current `index.html` is the deployment canonical.
The contact form posts name, optional company, email and message to
`submit_consulting_enquiry`. Its visible notice applies only to storing/responding
to this enquiry, not marketing. A durable receipt resets the unchanged form and
shows Message received; errors retain the draft and exact retries retain the
submission ID. An atomic trigger queues one alert per approved admin; current
membership and dispatch settings are checked immediately before SMTP. The receipt
is acceptance, not an inbox-delivery claim.

The `consulting` branch uses production `VITE_CONSULTING_SUPABASE_URL` /
`VITE_CONSULTING_SUPABASE_PUBLISHABLE_KEY` through Vercel branch-specific Preview
settings. The feature branch uses the UAT equivalents. Neither imports worker
bearers, service keys or SMTP credentials.

Backend runtime source was synchronized from the current tested coaching backend
(`02c26f3`) before adding the consulting migration/notification branch. Future
admin-notification backend releases must retain this consulting extension and the
existing SMTP sending/uncertainty guards. Backend source in this branch is the
reference for this separately published consulting capability. Do not replay
historical migrations or promote the consulting website bundle to coaching
production.

## 14 December 2026 — Live contact save and recipient verification

The later live check used application source
`e22ca5300900735ef12f151d684d0a9a8f49b479`, READY Vercel deployment
`dpl_APjvQ7NTrt4QmnBdEgFJ41qFAsiL`, on the public consulting domain. One
Send click produced the saved confirmation and cleared all four contact fields.
Independent production read-only SQL found exactly one matching enquiry, with
the full name, company, email and message equal to the submitted values and
consent version `2026-12-14`.

Exactly four distinct notification jobs cover all four current approved admins.
Every job is `sent` after one attempt, with an empty failure code and a recorded
SMTP-acceptance time. The primary agent also observed the matching marker and
all four contact fields in Inbox messages in the existing Ankit personal 97593,
Ankit personal 44924 and Ankit work accounts. Dhiraj's job records SMTP acceptance
at `2026-12-14T05:25:04.954776Z`. Normal Google sign-in to his mailbox reached a
genuine passkey challenge, so his Inbox placement remains unverified. The user
accepted verification through any approved admin Inbox; three were verified.
A later read-only check at `2026-12-14T16:07:59.438329Z` again found all four
current approved admin addresses with exactly one `sent` job each and zero
missing, duplicate or unsent jobs. No authentication was bypassed and no delivery
failure is inferred.

[Sanitized live-enquiry evidence](../deployment/release-evidence/2026-12-14-consulting-live-enquiry.json)
records the receipt, exact-content booleans, four delivery outcomes and three
observed Inbox receipts. The earlier v49 release evidence remains the historical
pre-submission snapshot. The independent readback and Inbox checks added no
further submission, resend, credential, recipient, backend or setting change.

## 14 December 2026 — Preserve the consulting email handler in release source

The final live test found that a later shared-worker release supported school and
community alerts but omitted `consulting_enquiry`. Its preparation failed before
SMTP even though the consulting form and four approved-admin jobs had saved.
The repaired worker dispatches consulting, school/community, registration and
digest messages together. Its two changed JavaScript files exactly match the
already tested and deployed compatibility source `32fea3b`; the other five
notification runtime/configuration files and delivery uncertainty guards remain
unchanged.

This consulting-branch source release carries both renderers, coexistence tests,
and the immutable school migration plus complete compatibility bridge for future
ordered database installations. It retains the original consulting migration and
privacy acceptance checks. Existing-target SQL application is separate: do not
replay the intermediate school migration on a production database with consulting
jobs. This release applies no remote SQL and promotes no coaching website.

Local gates passed: 88 targeted notification/database tests, 36 consulting
frontend tests, build and preservation verification. The v51 frontend and
`vercel.json` match the preceding consulting release exactly. A read-only audit
found all seven notification runtime/config files equal to the repaired source
on UAT and production. Production retains one final live enquiry and exactly
four sent jobs; its work-admin Inbox receipt contained all four correct fields.
UAT's database still lacks the consulting prepare/constraint branches, while
production still lacks the school prepare/constraint branches. The unified SQL
bridge is staged source, not a claim of applied database parity.

The broad repository test command still has the same 21 pre-existing coaching
and archived-document failures as the fully built consulting baseline. This
patch introduces no additional failing case; no full-suite success is claimed.

[Handler repair evidence](../deployment/release-evidence/2026-12-14-consulting-handler-fix.json)
keeps source checks, runtime readback, the earlier authorized live test and the
subsequent website release distinct. The matching merged SHA and final public
deployment are recorded in the release PR and its deployment checks.

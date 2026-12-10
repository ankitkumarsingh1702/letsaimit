# LetsAimIt project agreements

These instructions apply to this repository. Keep its skills and working
agreements here; do not install them into global Codex settings or skills.

## Brand and sign-in identity

- The public product and Google OAuth app name is **LetsAimIt** in every
  environment. Do not add “UAT”, “prod”, “demo” or “preview” to that public name.
- Public app homepage: `https://letsaimit.com`.
- Public privacy policy: `https://letsaimit.com/privacy/`.
- Public terms: `https://letsaimit.com/terms/`.
- Share the branding and configuration template across environments. The user
  explicitly chose on 20 November 2026 to reuse the existing verified UAT Google
  OAuth client and the existing Gmail SMTP sender/credential on production.
  Both application origins and Supabase callbacks are saved; real production
  Google sign-in is verified in the parity ledger. Preserve that configuration
  instead of creating another client/project or changing mail transport during
  a routine release.
- Google's
  [environment separation policy](https://developers.google.com/identity/verification/authentication-policy-compliance#use-separate-projects-for-testing-and-production)
  requires separate testing/production projects and excludes testing endpoints
  from production clients. The user's shared-client choice is a recorded
  deviation from that policy, not a compliance or inherited-approval claim.
  Do not silently replace the chosen setup; record any actual provider rejection
  or new user decision before changing it. Keep credentials in provider settings.
- Prepare both target configurations together within the authorized scope;
  record what is actually configured and verified. Production promotion
  carries the existing brand design rather than commissioning another one.
  Do not promise automatic Google brand approval or a free custom auth domain.
  Internal resource names may identify their environment without becoming the
  public app name.

## Release routing and parity

For OAuth, backend, environment, billing and parity work, use the project-local
[uat-prod-parity-workflow](.agents/skills/uat-prod-parity-workflow/SKILL.md).
Stage the same source and configuration requirements for both targets during
each change, and keep actual live evidence in the parity ledger. Use
`npm run parity:plan` for the deterministic source inventory; it never applies
database changes, copies secrets or declares live parity by itself.

For release work, use the repository skill at
[.agents/skills/letsaimit-release/SKILL.md](.agents/skills/letsaimit-release/SKILL.md)
and the current evidence in [docs/RELEASE-PARITY.md](docs/RELEASE-PARITY.md).

- **“merge and deploy” means UAT**: branch `uat`, website
  `https://uat.letsaimit.com`. It does not authorize a merge to `main`, a
  production promotion, or production backend changes.
- **“merge and deploy to prod” is the explicit production trigger**. Promote
  the tested UAT source and its complete feature, migration and test set;
  do not independently reimplement the changes on production.
- A production build uses production configuration from the same tested
  source. A UAT bundle may contain an inlined UAT backend URL and is not
  automatically safe to alias to the production domain.
- Keep database targets, registration data and test rows separate. Keep each
  target's public backend key, worker bearer, webhook signing secret and routing
  separate; the explicitly approved Google/Gmail reuse is not blanket permission
  to copy other secrets or business records.
  A Git/Vercel deployment does not establish that database migrations,
  OAuth callbacks, grants or production environment variables are ready.
- Record actual source SHAs and target verification. Mark missing production
  setup as pending; do not report feature parity from source inspection alone.

Keep the existing React/Vite, Supabase and Google identity flow. A source ZIP
may supply presentation changes; preserve working backend integrations when
the ZIP contains older or demo code. Release work does not authorize extra
product processing or AI stages.

## Modal and dialog lifecycle

For any modal, `<dialog>`, or drawer work, follow the project-local
[modal-lifecycle](.agents/skills/modal-lifecycle/SKILL.md) skill. Every form,
registration, enquiry, or action modal must automatically reset its form state
and close upon confirmed submission/save, surfacing confirmation via a
non-blocking post-close status notice while staying open with the user's draft
intact on validation errors, server failures, or conflicts.

For automation work, start with
[deployment/automations.json](deployment/automations.json). It maps email
senders, workers, schedules, delivery gates and other automated workflows.
It lists credential setting names; their values belong in provider settings.
Check the release parity ledger for live verification before changing a sender
or enabling dispatch. Transactional and manual attendance mail use the approved
Gmail SMTP configuration on both targets. Interactive/AMP attendance remains
paused; its separate sender approval and credentials are not a release
prerequisite while that delivery mode is disabled.

## Authorized configuration work

Complete authorized app-owned credential and configuration saves through native
CLI/API tools where available. Reuse the approved original private credential
source with safe digest/HMAC comparison and target readback; do not log plaintext,
put secrets in command arguments or Git, or ask the user to repeat a completed
save. Provider-returned hashes alone cannot recover an unavailable secret.
Use a genuine MFA, account-password or provider reauthentication handoff only
when that boundary actually prevents completion; ordinary app-secret entry is
not automatically a manual-user task. Preserve the provider's trust boundaries.

Use mocked financial/email flows and authorized read-only provider or connection
checks for release verification. Do not require a real payment or sent test
email just to complete a release gate. Actual payments remain the user's action;
report untested delivery or payment journeys accurately.

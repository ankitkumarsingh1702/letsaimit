# Website audit remediation — 11 December 2026

The requested trial journey is details + affirmative guardian consent → explicit
“Continue with Google and send” → verified Google callback → saved request →
closed/reset dialog and page confirmation. A normal Google login does not submit
a draft. The tab-only, bounded, expiring intent preserves the affirmative send
choice and a stable submission ID; ordinary restored answers do not grant consent.

| Audit item | Repair | Behavioral verification |
| --- | --- | --- |
| F01 trial refresh loss | Non-consuming draft restore, retained resume URL and explicit pending intent | Refresh retains answers; ordinary drafts stay unchecked; only a matching verified callback can send |
| F02 busy modal dismissal | Trial busy state reaches its owner; society uses synchronous mutation lock | X/Escape/backdrop lock during save; failure keeps draft; receipt resets/closes/notifies |
| F03 deletion auth race | Operation-bound completion survives own Auth loss; other-account/sign-out invalidates it | Focus refresh before receipt, A→B→A, and one read-only lost-response recovery |
| F04 stalled deletion | Service-owned status reports failed cleanup as stalled; explicit same-intent retry | Eight-attempt bound, truthful status, renewed confirmation and no mutation during status recovery |
| F05 invoice uncertainty | All unconfirmed post-mutation verification outcomes retain immutable request/payload | One committed invoice, temporary post-check failure, frozen fields and exact-ID replay; identity denial preserved |
| F06 feedback conflict | Explicit reload fetches fresh profile and revision; failure retains draft | Conflict at revision 1, load 2, save 3; account change discards late read |
| F07 stale event | No future date is asserted until confirmed; enquiry and public copy agree | Rendered page, metadata and WhatsApp prefill contain no elapsed upcoming date |
| Modal consistency | Coordinate/pointer-aware backdrop handling; dismissible timed completion notices | Inside padding/drag does not close; idle backdrop closes; notice dismiss/expiry |
| Worker diagnostics | Fixed-schema correlated events for existing schedulers/workers | Allowlist/redaction, count bounds, fixed outcomes, logger failure isolation and pg_net correlation |
| Release coverage | Portable mounted browser suite and GitHub regression workflow | Actual React components/effects with local mocked provider operations |

## Repeatable checks

Run `npm ci`, `npm test`, `npm run build`, `npm run verify:assets` and
`npm run test:indexing`. For mounted browser checks on a clean machine:

```sh
npx playwright install --with-deps chromium
PLAYWRIGHT_CHANNEL='' npm run test:browser
```

Without a channel override the scripts use installed Chrome. The workflow
installs and selects bundled Chromium. Fixtures block external network and do
not create accounts, save cloud registrations, charge/refund, send mail or delete
users. `BROWSER_ARTIFACT_DIR` optionally stores registration screenshots outside
tracked source. These checks simulate SDK callback/transport outcomes; they are
not a claim of a real Google round trip or provider delivery.

Backend changes are forward migrations `20261211141650` (stalled status) and
`20261211142019` (worker diagnostics), plus the delete-account and three worker
artifacts. Apply only these new migrations to existing targets; do not replay
historical schema or fabricate CLI history. Both target source plans include
the same artifacts. The release parity ledger records actual application,
function and database verification separately.

Production uses its own build configuration from the tested UAT source. The
approved shared Google/Gmail setup, target-specific secrets, consent/owner/RLS
boundaries, paused AMP mode and existing delivery guarantees are preserved.

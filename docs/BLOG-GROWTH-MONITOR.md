# Cloud growth reporting for fourteen coaching guides

The growth cohort includes the original ten 23 December guides and the four
existing guides refreshed on 24 December: beginner basketball, choosing basketball
coaching, football coaching by age and kids fitness programmes. It reuses Supabase Cron, `analytics-monitor`, the approved
read-only Google connections and existing Gmail SMTP. Daily primary collection
is 09:00 IST, with bounded 11:00/13:00 recovery. It continues after indexing
completion and the dated basketball monitor's January 5 stop. No laptop, new
paid service, Google scope or AI processing stage is needed.

When growth is enabled, one enriched Saturday blog report owns the existing
current-admin outbox. Indexing completion keeps its separate once-only notice;
it does not cancel a growth-owned weekly report. Current membership is checked
at enqueue, prepare and immediately before send. Existing leases, stable
Message-ID, bounded proven-unsent retries and uncertain-send quarantine remain.

The deterministic collection has three requested sources:

- Search Console: fixed-page impressions, clicks, weighted CTR and average
  position. One exact-cohort page/date query and one date-only freshness probe
  establish available final coverage; search terms are never requested.
- GA4: fixed production page/date/event aggregates for page views, phone taps,
  WhatsApp, trial/enrol buttons and recorded lead-saved events. Analytics opt-in,
  GPC and private-route suppression remain. Known tagged QA is filtered out;
  untagged testing cannot be certified absent.
- Supabase: consented guide-attributed saved trial/enrolment requests and admin
  acceptance decisions, counted by distinct saved request ID. The service-only
  RPC returns fixed public paths and counts, never customer identities.

There are still at most two native GSC requests and one native GA4 request per
collection. GA4 v2's fixed fourteen-day × fourteen-page × six-event grid has at
most 1,176 rows; its single request is capped at 1,200. Existing response-byte,
deadline, quality and integer limits remain, without unbounded pagination or
another provider/AI stage. The original ten-guide indexing cohort and its
already completed lifecycle are unchanged; adding growth coverage does not
restart URL Inspection or claim the four refreshed revisions are newly indexed.

GSC windows use America/Los_Angeles dates and final-coverage evidence. GA4 uses
its returned property timezone and a conservative lag. Business windows use
completed IST days, clamped to publication; the initial publication day can be
partial. Each source states its own dates. Missing, throttled, thresholded,
sampled or unavailable data is not presented as zero. CTR is clicks divided by
impressions; no-impression CTR and position are unavailable. Incomparable source
populations and windows are not combined into a conversion rate.

The original ten retain their 23 December observation start. The four refreshed
guides start on 24 December; pre-refresh rows for those four are excluded.
Each v2 GSC/GA4 page row has `coverageStart`: its actual eligible date within
that period, or null when the period ends before its start. Reports show null
coverage as unavailable, rather than recorded zero. Original source query windows
remain unchanged. Whole-cohort comparisons require complete equal seven-day
coverage for every guide; an older guide with two complete windows can still
have an individual comparison when the refreshed guides have partial coverage.
New-guide saved/review and first-payment windows are also unavailable until a
completed business window reaches their start. Current open follow-up stock is
an actual as-of observation and remains independent of those event windows.

After analytics consent, the first supported guide can remain in tab storage
for at most 30 minutes as an exact allowlisted path/version. An additional
unchecked form-source checkbox controls attachment to a new request. Campaign
labels keep their existing contract. OAuth retries preserve the originally
saved attribution and current TTL/permission; ordinary draft recovery restores
no consent. Withdrawal/GPC clears optional context. No historical backfill or
parent-identity matching is performed. Unshared requests stay unattributed.
The original ten keep consent version `2026-12-23`; the four refreshed guides
use `2026-12-24`. Only the exact valid path/version pair is accepted. This is
prospective capture: deployment does not relabel an older enquiry or infer
permission from a recovered draft, a past page visit or a contact tap.

A phone-link tap is intent, not an answered call. Saved requests are not unique
parents, and admin-accepted enrolments do not prove payment, attendance or a
completed admission. Actual connected calls and completed admissions remain
unmeasured.

The optional operations section adds current open follow-ups and first verified
monthly payments. New/contacted, unassigned and pending-review counts are stock
at their stated observation time, excluding declined/closed/deleted requests.
New requests older than 24 hours are labelled by age; they are not invented
appointments or deadlines. Explicit QA campaign and billing team-testing records
are excluded from these operation counts. Historical untagged testing remains
unknown. Existing saved/review counts keep their original definitions.

Payment reporting follows the exact saved registration, billing account, monthly
invoice and verified provider capture. It finds the first qualifying capture
across the account's full history before applying the report's business window;
renewals and one-off/late-fee invoices do not become new paid enrolments. Fully
and partially refunded first-payment counts are separate as-of subsets of the
gross first-payment count. They are not net revenue. Cancelled accounts retain
their recorded payment history. Offline payments and separate trial-to-enrolment
requests are not inferred or matched by phone/email. A first verified monthly
payment is not a universal completed-admission event.

The existing admin register exposes the voluntarily shared guide and supports
allowlisted guide/open-follow-up filters. Weekly links open trial and enrolment
queues separately and preserve these filters across Google sign-in; current
admin access still controls the records. Opening a call or WhatsApp link never
marks a request contacted or successful. Supported guide closing CTAs use the existing
trial form, its sport defaults and manual phone link.

Older snapshots without operations remain valid and show the new counters as
unavailable. Historical v1 snapshots retain their strict ten-row schema and
explicitly state that the four refreshed guides are not measured in that snapshot.
New v2 snapshots have fourteen ordered provider/business rows and operations v2.
Reports retain one enriched weekly email with aggregate and per-guide metrics,
private follow-up links and clearly separated saved/review/first-payment counts.
The v2 text groups those observations once per guide so the existing 24,000 text
characters, 48,000 HTML characters and 65,536 combined UTF-8 bytes remain sufficient.

Roll out the compatible Edge source first, then the forward RPC and validator
replacement while no monitor claim is processing, followed by the website's
new consent-path support. A missing SQL claim `cohortVersion` means legacy v1;
the forward claim marker activates v2, and only v2 is accepted for new snapshot
writes after that migration. Historical v1 validation remains available.
Preserve every
existing setting, schedule, receipt and historical snapshot. No extra sender,
job, AI stage, customer record or provider scope is introduced.

Do not reset an already successful daily claim to manufacture a fresh collection.
The 24 December v1 run remains historical evidence; the first v2 primary is the
next normal 25 December 09:00 IST slot, with the same bounded recovery. The
26 December 09:00 IST all-current-admin weekly report remains the first due
enriched report. Actual scheduled collection and SMTP/inbox delivery require
their own durable receipts; a deployed worker alone does not establish them.

The three growth tables are private with RLS; worker/aggregate RPCs are
service-only. Existing gates are retained: UAT collection and mail stay off;
production expansion requires actual migration, compatible deployed source and
target verification under the already approved production growth/mail gates.
Snapshots retain finite aggregates for 90 days, without raw
provider rows, queries, identifiers or form details. The existing blog mail
gate remains authoritative. Actual target evidence is in
[the release parity ledger](RELEASE-PARITY.md).

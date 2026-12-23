# Cloud growth reporting for the ten December guides

The fixed ten-guide cohort reuses Supabase Cron, `analytics-monitor`, the approved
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

GSC windows use America/Los_Angeles dates and final-coverage evidence. GA4 uses
its returned property timezone and a conservative lag. Business windows use
completed IST days, clamped to publication; the initial publication day can be
partial. Each source states its own dates. Missing, throttled, thresholded,
sampled or unavailable data is not presented as zero. CTR is clicks divided by
impressions; no-impression CTR and position are unavailable. Incomparable source
populations and windows are not combined into a conversion rate.

After analytics consent, the first supported guide can remain in tab storage
for at most 30 minutes as an exact allowlisted path/version. An additional
unchecked form-source checkbox controls attachment to a new request. Campaign
labels keep their existing contract. OAuth retries preserve the originally
saved attribution and current TTL/permission; ordinary draft recovery restores
no consent. Withdrawal/GPC clears optional context. No historical backfill or
parent-identity matching is performed. Unshared requests stay unattributed.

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
marks a request contacted or successful. Ten-guide closing CTAs use the existing
trial form, its sport defaults and manual phone link.

Older snapshots without operations remain valid and show the new counters as
unavailable. Roll out the compatible Edge source first, then the forward RPC and
validator replacement while no monitor claim is processing. Preserve every
existing setting, schedule, receipt and historical snapshot. No extra sender,
job, AI stage, customer record or provider scope is introduced.

The three growth tables are private with RLS; worker/aggregate RPCs are
service-only. New growth defaults off on both targets. UAT collection and mail
stay off; production activation requires actual migration, source and disabled
guard verification. Snapshots retain finite aggregates for 90 days, without raw
provider rows, queries, identifiers or form details. The existing blog mail
gate remains authoritative. Actual target evidence is in
[the release parity ledger](RELEASE-PARITY.md).

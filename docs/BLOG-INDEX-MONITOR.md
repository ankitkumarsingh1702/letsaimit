# Cloud indexing checks for the ten December guides

The ten fixed production URLs in `deployment/automations.json` use the existing
Supabase Cron, `analytics-monitor` Edge function, production-only Search Console
read-only connection and Gmail SMTP sender. The owner's computer is not part of
the scheduled execution path. This Supabase collector has no AI processing and
adds no paid service.

The daily primary wake is **09:00 IST**, with **11:00 and 13:00 IST** recovery
wakes. SQL skips provider calls after a successful daily collection and limits
failed collection attempts to three per IST day, respecting Google Retry-After.
Each collection reads only the ten fixed Google URL Inspection results and the
public HTML, robots and sitemap. It runs no website JavaScript or GA4 events.

URL Inspection describes Google's recorded indexed version. Separate public
HTTP checks verify current status, exact canonical, indexing directives, robots
permission and sitemap membership. A pending URL is reported as pending, not as
a technical fault or zero traffic. Missing/auth-failed Google observations stay
unavailable and never count as confirmed non-indexed results.

The first weekly report is **Saturday, 26 December 2026**, covering the partial
first period from 23 December. Later Saturday reports show the latest per-URL
status, bounded daily history and technical issues. A missed report is caught up
from the latest due Saturday. Current approved admins are resolved from the app's
membership table and checked again before each send; parent contacts and public
form alert recipients do not receive these reports.

Completion requires ten `PASS` verdicts, exact Google/user canonicals and passing
public checks in one collection. SQL records a durable completion latch and
queues one completion mail per current admin. Daily collection then stops while
completion delivery can still drain. This is an observation at that time, not a
promise of permanent indexing, rankings or business uplift.

When [ongoing growth reporting](BLOG-GROWTH-MONITOR.md) is enabled, its enriched
Saturday message replaces the indexing-only weekly message through the same
outbox and current-admin delivery checks. Indexing completion stops only index
inspection; growth collection and its weekly report continue independently.

Reports have stable Message-IDs and per-recipient leases. Proven-unsent attempts
retry at most three times; an uncertain SMTP outcome is quarantined rather than
automatically resent. A still-unsent overlapping weekly report is superseded by
completion. The completion latch and weekly watermark survive 90-day cleanup.

The four settings/run/snapshot/report tables remain private with RLS. Worker
RPCs are service-only. Snapshots retain fixed paths, finite status codes, match
flags and timestamps, not raw HTML, Google text, arbitrary canonical URLs,
credentials, queries or parent/child records. Operational logs contain correlated
stage/count/failure/time tags only.

The existing basketball GA4/CTR observation window and **5 January 2027** stop
remain unchanged. The blog cohort has an independent lifecycle, and the shared
wake can continue it after that date. Retain the approved GSC connection while
basketball, blog indexing, ongoing growth or their delivery reconciliation remain
active. UAT collection and mail stay off; its verification uses mocks and disabled
live gates.

Routine refresh and bounded transient retries recover automatically. Persistent
HTTP/noindex/canonical/robots/sitemap defects must be corrected through the
normal tested UAT-to-production release; the monitor does not rewrite the site
or broaden Google's permissions. Google determines crawl timing and inclusion.
Use [indexing operations](INDEXING.md) for a reviewed sitemap submission; ordinary
blogs are not eligible for Google's restricted job/livestream Indexing API.

A separate personal cloud maintenance task is active from **24 December 2026,
10:00 IST**. Through existing connected GitHub and an approved admin's Gmail,
it reads only new authenticated monitoring reports, verifies reported public
website defects and carries scoped fixes through the normal PR, CI, UAT and
production workflow. It does not make duplicate Google inspection calls or
send additional email. Persistent access/deployment failures become specific
owner notifications; pending Google inclusion alone is not a website defect.
It notifies the owner once on a verified indexing-completion report. When
ongoing growth reporting is enabled, it continues reading the enriched weekly
reports and maintaining verified website issues after indexing completion.
Its saved prompt contains its bounded durable checkpoint and execution context;
it does not depend on this local checkout or a running Mac. Activation and
connector access are verified, but its first scheduled execution and future
fix/delivery outcomes are not yet observed. This maintenance task is separate
from the deterministic Supabase collector and its all-admin SMTP reports.

Source contracts describe the intended setup. Actual migrations, worker source,
schedules, production settings and first collection evidence belong in the
[release parity ledger](RELEASE-PARITY.md).

# Parent acquisition operations

The December 2026 release uses the existing website, Google sign-in, private
Supabase register and scheduled aggregate reporting. It adds no paid service,
advertising spend, AI processing stage or automatic parent outreach.

## Invitation links

Approved admins can open **Parent invitation links** on the dashboard overview,
choose WhatsApp or Instagram and copy a link or a prepared parent message.
Copying does not send or publish anything. Use the matching channel link in
permitted parent groups or the official Instagram profile/story.

- [WhatsApp basketball](https://letsaimit.com/bengaluru/basketball-coaching/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial)
- [Instagram basketball](https://letsaimit.com/bengaluru/basketball-coaching/?utm_source=instagram&utm_medium=social&utm_campaign=basketball-free-trial)
- [WhatsApp programmes](https://letsaimit.com/programme/?utm_source=whatsapp&utm_medium=social&utm_campaign=parent-onboarding)
- [Instagram programmes](https://letsaimit.com/programme/?utm_source=instagram&utm_medium=social&utm_campaign=parent-onboarding)

Prepared basketball message:

> Looking for basketball coaching for your child aged 5–14 in Bengaluru? Explore
> LetsAimIt sessions at Nambiar Bellezea and Nambiar Ellegenza. Request a first
> session; the team will confirm availability, timings and community access.

Append the matching channel link. Do not promise a batch, price, public venue
access or immediate booking until staff confirm it. Invite parents through
channels where the group owner permits these invitations; avoid repeated bulk
messages or using scraped contact lists. The official contact remains
+91 88688 86074 and the official Instagram profile is `@lets_aimit`.

## Measurement and consent

Only the exact production origin may load Google Analytics. UAT and preview
pages do not send production GA4 events, even when their bundle has a GA ID.
All synthetic browser tests intercept Google and backend traffic.

Analytics starts only after affirmative permission and respects Global Privacy
Control. Declining on the Privacy page disables subsequent collection and clears
the tab campaign label. No parent/child fields or raw query/referrer paths go to
Google. A finite approved campaign label can survive sign-in in this browser tab
for at most 30 minutes; ordinary reads do not renew it.

Saving a campaign with an enquiry requires a separate optional checkbox. This
choice is unchecked on ordinary drafts and account changes. The existing
explicit Google-and-send action may carry its original choice through the
verified callback while the label and analytics permission remain valid.
Missing, withdrawn, expired or invalid optional context never blocks a request.
The first saved request fixes its original label; retries do not rewrite it and
old requests are not backfilled. Admin details and CSV show **Not shared** when
there is no valid, explicitly shared label. A label identifies a link, not a
verified parent or a customer.

On 20 December the six `*_click` intent events were unmarked as GA4 key events
in the production property, then verified after reload. Event collection remains;
`lead_saved` and Google's existing default lifecycle/purchase key events remain.
Private parent dashboards remain excluded from GA4, including OAuth auto-save.
**Confirmed database receipts**, rather than GA4 key-event totals, count saved
parent requests. A WhatsApp click is an intent, not a sent message or enquiry.

The cloud basketball report restricts GA4 to host `letsaimit.com` and the exact
basketball landing page. Explicit `seo-attribution-check` campaign sessions have
a separate QA line. Other sessions remain unverified: historic untagged testing
cannot be recovered reliably. Older snapshots are unchanged; an empty lagged
response does not establish zero visitors. Sitewide traffic and basketball
landing-page traffic are different denominators.

## Observation and follow-up

The existing cloud monitor keeps its 19 December–1 January observation window,
26 December and 2 January admin reports, 5 January hard stop and 90-day retention.
It runs in Supabase when the owner's Mac is off. The 20 December release changes
the basketball description, parent decision copy and contextual trial links from
the fitness article; the recently revised basketball title is retained. Record
this as an intervention within the window, not an isolated title experiment.

Review Google Search clicks/impressions/CTR/position together. Compare equal
windows and note the low baseline volume; Google can rewrite snippets and gains
are not guaranteed. Review tagged consented visits, confirmed saved requests,
qualified requests and actual trial attendance separately. Do not identify all
Direct sessions as customers, or equate Search Console clicks with GA4 sessions.
No CTR, traffic or customer uplift is established merely by this release.

After an authorized production release, use the existing discovery verification
and notification flow in [INDEXING.md](INDEXING.md). Notifications do not force
Google indexing or ranking. Ordinary coaching pages are not eligible for Google's
job/livestream Indexing API.

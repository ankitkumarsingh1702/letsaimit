# Consented website analytics

Production uses the existing GA4 property and manual public-page/action events.
UAT has no production measurement ID. Enhanced Measurement, Google Signals and
advertising personalisation remain off. No extra tag manager or provider is needed.

The existing analytics choice remains affirmative opt-in. Global Privacy Control
overrides that choice. No Google analytics script, event or acquisition snapshot
is created before consent. A private dashboard or sign-in route does not initialise
analytics; entering one pauses an already-loaded tag with Google's `ga-disable`
flag. Returning to a public page resumes only with the existing consent.

## Acquisition contract

At consent time, `src/lib/analyticsAttribution.js` derives a small in-memory
snapshot. It is not saved to cookies, local storage or the backend. Public SPA
navigation keeps that snapshot; a new document can establish a new acquisition.
Navigating away from a campaign URL before consenting can lose its attribution.

- Recognised HTTPS referrers map to fixed public platform origins. Paths, queries,
  credentials, unusual ports, unknown domains and authentication origins are discarded.
- Campaigns require exactly one `utm_source`, `utm_medium` and `utm_campaign`,
  with an exact source/medium combination and a predefined campaign label.
  Matching is case sensitive. Duplicate, missing or unknown values do not set a campaign.
- No raw query, `utm_content`, `utm_term`, click ID, arbitrary campaign name or
  full referrer URL is sent. Page URL/title comes from canonical route metadata;
  unknown paths use `/404/` rather than echoing the requested path.
- Campaign values override the recognised referrer for GA4 campaign attribution.
  Unknown traffic can still be Direct; this is intentionally bounded attribution,
  not a complete record of all visits or marketing sources.

Supported source/medium combinations:

| Source | Medium |
| --- | --- |
| google, bing | organic, cpc |
| facebook, instagram | social, paid_social |
| youtube, whatsapp | social, referral |
| newsletter | email |
| letsaimit | referral |

Predefined campaigns: `basketball-free-trial`, `football-free-trial`,
`parent-onboarding`, `society-coaching`, `school-coaching`, `seo-attribution-check`.
Add genuinely needed public labels in the registry and regression tests; never
encode a parent, child, account, group, email, phone number or other identity.

Example public campaign URL (constructing a URL does not send a message):

```text
https://letsaimit.com/bengaluru/basketball-coaching/?utm_source=whatsapp&utm_medium=social&utm_campaign=basketball-free-trial
```

The privacy notice discloses public-page/action measurement and recognised source
and predefined campaign labels. Private records and form contents stay excluded.
Consent grants analytics storage only; advertising storage, user data and
personalisation are explicitly denied. No customer lead is fabricated to test
a conversion event.

## Verification and interpretation

`tests/analytics.test.js` exercises the real module at runtime with synthetic
browser globals. The mounted browser fixture exercises the actual consent UI
and SPA navigation with a fake GA ID and an intercepted script: it sends no
Google or backend traffic. Real UAT must remain isolated from production GA4.

Post-release checks distinguish browser payloads/ingestion, processed GA4 source
reports, and actual customer activity. Processing can lag. Neither a synthetic
QA event nor registering a key-event name establishes a real lead or sale.

Global safe metadata and `send_page_view: false` are queued before `gtag('js')`,
as well as in the stream configuration. This prevents an SDK initialisation
pageview preceding the manual event with the browser's unfiltered URL.

For an isolated real-SDK transport check, download the current script from
Google's official `gtag/js?id=G-59G8BK3LH9` endpoint to a private local file, then
run `npm run test:analytics:browser` with `REAL_GA_SDK_FIXTURE` set to that file
and `ANALYTICS_CASE_FILTER='real SDK'`. The SDK is served locally and **all
collection requests are intercepted before network**. The test checks complete
query/body fields, exactly one initial pageview, campaign/referrer preservation
and exclusion of synthetic private values. It never records client/session IDs
in artifacts. The default CI fixture stays offline and uses a fake measurement ID.

References: [Google configuration](https://developers.google.com/analytics/devguides/collection/ga4/reference/config),
[campaign attribution](https://support.google.com/analytics/answer/11242841),
[disabling collection](https://developers.google.com/tag-platform/security/guides/privacy).

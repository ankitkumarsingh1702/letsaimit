# Logo audit A — v38 preparation

Date: 13 December 2026 (Asia/Kolkata). Baseline: native Site v37, commit `eedbd0e8779efe553a7c19d206c592139b028858`.
Scope: Personio, Pebl, Salesforce, Slack, Docusign, Cisco. Read-only audit; no native/React production edits or publishing. Root owns Intuit and rendered placement testing.

## Result

Five marks should be retained. Docusign is the correct current icon, but the complete current corporate lockup is preferable and explicitly required by its logo guideline. There is no evidence that the other five are the wrong company or outdated artwork.

| Company | Current asset and evidence | Recommendation |
| --- | --- | --- |
| Personio | `personio.svg`, vector 489×93. Visually inspected. Exact byte match to the official wordmark linked by Personio `/org/`; SHA-256 `c47c34238499f2207c1d19a1d4718bceef3db046dff71d9d84acdcf8bf54829c`. | Keep. Current wordmark, sharp vector. Use existing dark-mode contrast treatment. |
| Pebl | `pebl.png`, transparent 192×192. Visually inspected. Exact byte match to the 192px favicon linked by `hellopebl.com`; SHA-256 `7a641887a6be0c7a2a30109657b0f3685155becf8b36509beb5fe5867322cc81`. | Keep at current small logo scale. Correct Pebl, formerly Velocity Global; unrelated `pebl.com` is a different company. |
| Salesforce | `salesforce-original.svg`, vector 205.73×144. Visually inspected against current Salesforce Brand Central cloud image: matching cloud silhouette, white wordmark and bright blue. This is a visual comparison, not a source-byte match. | Keep. Current guide specifies cloud logo ≥40px wide; root should check smaller work/recommendation placements. Career source is 48px wide and passes that sizing rule. |
| Slack | `slack-original.svg`, vector 54×54. Visually inspected. Exact byte match to `https://a.slack-edge.com/1f40066/marketing/img/nav/logo.svg`, linked by the current Slack homepage; SHA-256 `1f40066b694020057218c46eb2a11982b278d89b2dc8f96a21e4ea04e2b9db3b`. | Keep. Authentic current four-color mark, sharp vector. |
| Docusign | `docusign.png`, transparent 192×192. Visually inspected. Exact byte match to the current official Android favicon; SHA-256 `dbb45b8f18b37478c5e7c995d21cfb0966b2cec870771055e60bc3883ae43b41`. Correct Nexus icon; not a wrong/old logo. | Replace company-logo presentations with official Nexus + wordmark SVG. Official guide says not to use icon or wordmark alone. Avoid squeezing the full lockup into a square. |
| Cisco | `cisco-original.svg`, vector 108×57. Visually inspected: Cisco bridge bars + CISCO, not Webex. Existing `docs/experience-precision/cisco-provenance.json` records unmodified official homepage geometry, retrieved 11 Dec 2026. | Keep. Corporate identity is correct; this audit did not repeat a live byte match because direct current homepage fetch returned HTTP 403. |

## Docusign replacement available

Official brand guide: https://brand.docusign.com/logo

Exact linked vector: https://cdn.prod.website-files.com/67d160f23e7ffa1df49339fc/67dcd2505ea595bc4b5d0bf3_logo-full-color.svg

Downloaded unchanged and visually inspected: `/workspace/scratch/ebccf2f20296/logo-audit38-a-scratch/docusign-full-official.svg` (5,517 bytes; SHA-256 `7fa4746934b42704fe396d2458c23f04c3efbbb3ac98189d733721b37332c9f6`). It contains both icon and black wordmark; dark presentation needs contrast review. The same guide documents one-color alternatives where the full-color version cannot contrast and gives a 52px minimum usage size.

## Authoritative sources

- Personio official page and exact file: https://www.personio.com/org/ ; https://images.ctfassets.net/p03bi75xct27/63MjoVGVR0nzzhwVyPtACw/b9cee13c91b3007892000f5fde779a24/Personio_Wordmark_Black.svg
- Pebl official current site: https://hellopebl.com/ ; exact favicon: https://cdn.sanity.io/images/pvl3ftbb/production/b17453209a765f719096f698f193b44c1969e2f6-512x512.png?w=192&h=192&fm=png&fit=max
- Pebl identity/rebrand: https://hellopebl.com/company/velocity-global-is-now-pebl/
- Salesforce current Brand Central: https://help.salesforce.com/s/articleView?id=001115548&language=en_US&type=1 ; official visual compared: https://cdn.prod.website-files.com/691f4b0505409df23e191b87/69418ad6d114f7db35498ad3_img-cloud-logo.avif
- Slack current homepage and media kit: https://slack.com/ ; https://slack.com/media-kit
- Docusign exact current favicon: https://www.docusign.com/assets/images/android-chrome-192x192.png
- Cisco corporate logo page: https://www.cisco.com/c/en/us/about/brand-center/logo-usage-guidelines.html

## Checks performed and limits

Read current `build.mjs`, `experience-gallery-data.js`, `recommendations.js` references plus React brand provenance and validation docs. Rendered all four used SVGs through Inkscape for visual inspection; inspected two current PNGs directly. Downloaded primary-source assets for exact checks as recorded. No browser/device-layout claim is made. Native retains unused Webex/older Slack assets, but current career source uses Cisco, not Webex; their mere presence is not a defect.

## Follow-up: official Docusign dark variant recovered

The public Press Kit linked by https://brand.docusign.com/resources contains **Docusign Horizontal Color White**. Public asset metadata: https://brandfolder.com/api/v4/assets/w3cxfk8z5xj3xxv6g9mt5tz?include=attachments . The SVG attachment is `sh39x989677vv75wfrxzvxnf`, original filename `Docusign Horizontal_White.svg`. Its original download was retrieved unchanged from the URL supplied by this metadata, with no login or credentials.

Saved file: `/workspace/scratch/ebccf2f20296/logo-audit38-a-scratch/docusign-horizontal-white-official.svg`

- 3,896 bytes; viewBox `0 0 1200 241.4`.
- SHA-256 `6dd60faa0e35f2dfe342c452ed414a084d384d11793bd0f0eb03c2b1c6f1405c`.
- Complete official colored Nexus plus white wordmark, suitable for dark surfaces without CSS recoloring.
- Rendered unchanged to a scratch PNG on plum and visually inspected. SVG scan found no script, foreignObject, embedded image, iframe, event handler, or external href.
- Public Press Kit UI interaction was attempted for its download modal; the original file was ultimately obtained through the public metadata response. The remote interaction session was explicitly stopped. No browser/device layout test was performed.

## Final matching Docusign pair

The original matching light SVG was fetched unchanged from public Press Kit asset **Docusign Horizontal Color Black**, ID `285p89bsk3rwjfgcqbmjnjq` using https://brandfolder.com/api/v4/assets/285p89bsk3rwjfgcqbmjnjq?include=attachments . Its original filename is `Docusign Horizontal_Black.svg`. Both themes now have the same official viewBox `0 0 1200 241.4`.

- `/workspace/scratch/ebccf2f20296/logo-assets38/docusign.svg`: 3,728 bytes; SHA-256 `8f77cfc832517c619bc1b8d82a6a478ee18d97442b4c78b006b0286cec91e1a8`.
- `/workspace/scratch/ebccf2f20296/logo-assets38/docusign-white.svg`: 3,896 bytes; SHA-256 `6dd60faa0e35f2dfe342c452ed414a084d384d11793bd0f0eb03c2b1c6f1405c`.
- Exact source download URLs, original filenames and hashes are recorded in `/workspace/scratch/ebccf2f20296/logo-assets38/docusign-provenance.json`.
- Both SVGs passed the safety scan. No production files were modified.

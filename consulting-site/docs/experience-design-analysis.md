# Experience reference: design review

Date: 11 December 2026

Scope: `#experience` only. The reference was directly viewed by the lead and each of the twelve initial specialists listed below. No application source was changed by this team.

## Coherent direction

Keep the existing centered Work experience heading, Plus Jakarta Sans schema, section separator, surrounding paper and subtle texture. Inside this section, use six calm career cards in a desktop three-column, two-row grid. Preserve the seventh chronological record as a purposeful full-width early-career row. On phones, all records stack in their original order.

The reference's useful architecture is the repeated company/date row, employer line, prominent role, short topic labels, deliberate breathing room and thin divider above the final scope. Its vacancy actions and compensation data are inappropriate for this portfolio and are not carried over.

## Geometry and type

- Reference measurements are approximate: 940px centered grid on a 1200px canvas; 300px by 329px cards; 20px gutters; 24px internal padding; 16px corners; 44px brand wells.
- The current 960px portfolio paper permits a scoped 800px career rail. At 16px gutters, three cards are approximately 256px wide. Use 20px card padding at this size.
- Use three columns only when the available section width is about 780px or more, two columns around 520–779px, and one below that. Container-based sizing avoids assumptions about page margins.
- Keep the shared section title at 24px desktop / 22px phone, weight 500. Card roles use 18px; employer names 16px; dates, tags and scope 14px. No new font family or smaller type is necessary.
- Use content-driven heights. Equalize cards within each desktop row; allow cards to grow for long role names, wrapped tags and enlarged text. Avoid fixed-height clipping.
- Preserve phone side rails: 24px normally, 20px at the smallest existing breakpoint. Use 16px card gaps.

## Content mapping

Separate the employer identity from the approved role. Dates remain exact and chronological. Use only topics already present in each existing detail. Place remaining scope below the divider, without repeating the tags. Static tags must not look or behave like buttons.

Suggested mapping, subject to final source audit:

| Record | Main role or scope | Topics | Divider footer |
| --- | --- | --- | --- |
| LetsAimIt for Personio | Lead-to-Cash Consultant | Salesforce CPQ, Chargebee, Workato | Renewal pricing |
| Pebl | Principal Product Manager | Quote-to-Cash, Pricing | AI growth analytics |
| Salesforce | Product Manager | Billing, CPQ platform | Slack migration |
| DocuSign | Lead Product Owner | Partner ecosystem | Reseller marketplace |
| Intuit | Senior Technical PM | Partner channel, O2C | Cash reconciliation |
| Cisco Webex, GoTransverse / Rackspace | SaaS billing architecture (scope, not a fabricated job title) | No forced extra tags | Pricing catalogs |
| Wipro, Bristlecone, Korea Telecom | Order lifecycle and billing integration | No forced extra tags | Retain as the earliest full-width record, 2007–2013 |

Do not add an explanatory intro merely to fill space. Work experience is already a clear label. Do not invent locations, job status, employment types, salaries, relative dates, Save controls or Apply buttons. Do not introduce links to content that remains hidden inside a closed disclosure.

## Material, marks and wrapping

Use a pale blue paper surface, roughly a 5% accent-blue mix into the existing paper token, and a restrained line. Keep the section background transparent. A 16px radius and at most a shallow 0 1px 2px shadow at about 2% opacity follow the reference's low-depth treatment. Carry existing grain at roughly 1–2% opacity into cards; avoid a visibly noisy patch or blue glow.

Use existing verified LetsAimIt, Pebl, Salesforce, DocuSign and Intuit assets. A 44px well with a 28–32px contained logo gives consistent scale. Keep true brand colours. Adjacent employer text supplies identification, so repeated decorative logo alt text can be empty. For grouped history without a verified mark, use readable employer text and omit a fake icon.

Use balanced role wrapping and natural topic wrapping. Keep each month/year pair together when possible, but permit a date range to break between endpoints. The top row must expand under text enlargement; no global nowrap, ellipsis or hard-coded line breaks.

## Actual initial specialist roster and findings

All twelve specialists directly viewed `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-200041).png`.

| Specialist | Focus | Main finding |
| --- | --- | --- |
| /root/experience_design_lead/d01_geometry | Geometry | Approximately 300×329 cards, 20px gutters, 24px padding, 16px radius, shared content rails. |
| /root/experience_design_lead/d02_typography | Type hierarchy | Separate company from role; retain 24/22, 18, 16 and 14px roles; balance rather than truncate. |
| /root/experience_design_lead/d03_whitespace | Spacing | Widen only this section to 800px; keep flexible inner whitespace and existing section separation. |
| /root/experience_design_lead/d04_marks | Company marks | Use verified originals in consistent wells; omit fabricated marks for grouped history. |
| /root/experience_design_lead/d05_zones | Content zones | Exact dates replace Save; remaining approved scope replaces vacancy footer; no repetitions. |
| /root/experience_design_lead/d06_material | Surface treatment | Very subtle blue paper, faint edges and shallow shadow; no separate outer panel. |
| /root/experience_design_lead/d07_phone | Phone composition | Single column on 320/390/560, content-driven height, unchanged readable type, natural expansion at 200%. |
| /root/experience_design_lead/d08_grid | Grid thresholds | Base columns on actual available width; first six plus deliberate full-width seventh. |
| /root/experience_design_lead/d09_tags | Topics | Preserve approved concepts, one to three tags only as needed, no fictional job attributes. |
| /root/experience_design_lead/d10_dates | Chronology | Exact periods top-right; keep date endpoints intact where possible and allow wrap. |
| /root/experience_design_lead/d11_history | Seven-record mapping | Grouped employers have scope headings, not invented roles; earliest record remains visible. |
| /root/experience_design_lead/d12_continuity | Portfolio continuity | Shared heading schema, blue paper and section separator tie the wider grid to adjacent sections. |

## Review status

Initial twelve reference analyses complete. Three allocated final design reviewers have not yet been launched. They will review implementation, real responsive captures and final continuity after the root agent provides the candidate.

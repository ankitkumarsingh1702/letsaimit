# Experience: unboxed editorial composition

Reviewed 11 December 2026. Scope: latest user request, attached editorial color guideline, current `build.mjs` / `content.js` / CSS, and actual v15 desktop screenshot.

## Decision

Keep seven chronological records. Give the 2007–2013 record exactly the same visual status as the six later records. Remove the `Early career` label and the separate foundation layout. Retain grouped employers where the approved source provides one shared period, because assigning a date or job title to each would invent employment history.

All twelve named organizations can have authentic marks: LetsAimIt, Personio, Pebl, Salesforce, DocuSign, Intuit, Cisco Webex, GoTransverse, Rackspace, Wipro, Bristlecone and Korea Telecom / KT. Slack remains a project under Salesforce; it is not an additional employment record. First entry remains `LetsAimIt for Personio`, not an assertion that Dhiraj was a Personio employee.

## Composition

- Centered section heading using the existing h2 role, 24px desktop / 22px phone. Optional selection highlight on the word `experience` uses the supplied blush fill, plum ink, thin frame and small corner marks. Do not enlarge it to the Hushh document's unrelated 40px marketing heading.
- Wide desktop: an 800px rail, three columns, 24–32px horizontal gap, 44–52px row gap. The seventh record is centered in the last row at the same width as the others. Do not make it a full-width appendix.
- Two columns only when the content rail allows each record at least 248px; single column through 560px. At narrow tablet widths, the existing reading rail may force one column earlier, which is acceptable.
- Every record uses one order: period, unboxed logo strip, employer name, role or work focus, remaining scope. Put dates on their own quiet line if grouped logos would otherwise collide with them.
- Logos are optical peers, not identically squeezed squares: preserve aspect ratios, use roughly 28–32px height for compact marks and 22–26px for wordmarks, up to 78–90px width. A three-logo row can wrap deliberately at small widths. No circular white wells or repeated mini backgrounds.
- Employer names use existing 14px / 500 role. Main role or focus uses 18px / 500. Dates and scope use 14px / 400. Keep only these three sizes plus the section title.
- Remove per-record backgrounds, borders, radii, shadows and decorative pseudo-element fills. Remove colored topic pills; convert their text into one or two calm unboxed scope lines.
- Use one continuous, softly masked paper treatment behind the whole section: pale blush near the upper-left, honey toward the lower-middle, orchid near the right edge, with the site's existing fine grain. No rectangle edges, fixed dark patch, individual glows, or decorations that resemble an infographic.
- Let whitespace separate records. If more structure is needed, use a faint shared horizontal rule between desktop rows and between phone records, never four-sided borders.
- Mobile spacing: 28–36px between each record's information group and the next. Keep the section's existing 56px top padding / 88px outer separation. Remove the old 304px fixed card min-height; it creates empty blocks after pills disappear.

## Approved copy mapping

| Period | Employer line | Main role / focus | Supporting scope |
|---|---|---|---|
| Jul–Dec 2026 | LetsAimIt for Personio | Lead-to-Cash Consultant | Salesforce CPQ, Chargebee, Workato / Renewal pricing |
| Nov 2024–Jun 2026 | Pebl | Principal Product Manager | Quote-to-Cash, pricing / AI growth analytics |
| 2021–2024 | Salesforce | Product Manager | Billing and CPQ / Slack migration |
| 2019–2021 | DocuSign | Lead Product Owner | Partner ecosystem / Reseller marketplace |
| 2017–2019 | Intuit | Senior Technical PM | Partner channel, Order-to-Cash / Cash reconciliation |
| 2013–2017 | Cisco Webex, GoTransverse / Rackspace | SaaS billing architecture | Pricing catalogs |
| 2007–2013 | Wipro, Bristlecone, Korea Telecom | Order lifecycle and billing integration | No additional copy needed |

The last two main labels describe work focus, not invented job titles. Keep all source timeline objects intact even though the old About section is gone.

## Acceptance checks

1. `.reading.built-at`, its heading and its portrait/logo lattice do not exist in native or React DOM. `#about` remains absent.
2. Seven records share the same class/markup pattern; no `.career-foundation` or `Early career` label remains visible.
3. All twelve actual organization marks render with no broken assets; their accessible company names are supplied by adjacent text, with decorative duplicate images using empty alt text.
4. Three desktop columns become one coherent phone reading column. The last record has the same visual weight and width as the rest.
5. Computed entry background is transparent, border absent, shadow none; no child chips or logo wells recreate the boxed feel.
6. Same Plus Jakarta Sans family and 24/22, 18, 14px schema. Names and role phrases wrap naturally; avoid a lone final word where feasible without hardcoding fragile breaks.
7. 320, 390, 560, 768 and 1440px checks: no horizontal document overflow, cropped logos, colliding dates, or texture edge rectangles. Also inspect a dark theme and 200% type case.
8. Background texture stays behind text, low contrast, and visually continuous with adjacent sections. Logos keep authentic brand colors; do not tint the actual employer marks to plum.
9. First-visit reading order stays clear: who, when, role, work. No job-board controls such as Save / Apply, salary, or invented engagement status from the Pinterest card reference.
10. Texture is CSS decoration rather than unnecessary image generation. Use actual image pixels review after numeric layout checks.


## Implemented-source review

Read the implemented `experience.js`, native markup, `experience-editorial.css` and `editorial.css`. No structural blocker found.

- All seven records use the same `career-entry` structure. All twelve employer/client marks are present. The old foundation output is gone.
- Grouped periods and LetsAimIt/Personio relationship remain accurate. Splitting the last focus into `Order lifecycle` / `Billing integration` preserves the approved meaning.
- At the default 16px root size, the 792px three-column and 520px two-column container thresholds exactly match the 248px minimum track and 24px gap.
- At 200% root text size, tracks require 496px each; the maximum 800px rail therefore becomes one column. The centering container queries no longer apply, so there is no orphaned narrow last record.
- The two three-logo rows require 240px and 232px respectively, including gaps; both fit the default minimum 248px track. Logos can wrap if a narrower constrained context occurs.
- The background extends to the page edge at 320px but not beyond it. Larger widths retain a buffer; the mask removes rectangular gradient edges.
- Entry surfaces are transparent with no shadow or radius. Phone separators are single top hairlines, not closed boxes.
- Pixel review remains necessary for optical logo scale, visibly continuous texture, and dark-mode treatment. This structural review is not a claim of completed browser validation.

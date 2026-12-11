# Experience reference: content and responsive review

Date: 11 December 2026

Scope: `#experience` only. This lead and all twelve initial specialists directly viewed the supplied reference image. They also inspected the relevant existing source where their assignments required it. No application source was changed by this team. Findings below are implementation criteria, not claims of completed browser validation.

## Approved direction

The reference's six-card structure translates to the first six chronological records. The seventh, earliest record remains visible as a full-width early-career row. Keep one ordered list, the existing centered Work experience heading, and the existing surrounding paper. Cards use a restrained blue tint and decorative grain, not an additional section-sized background panel.

Keep three type sizes within the section: shared h2 at 24px desktop / 22px phone; role or scope headings at 18px; company, period, topics and footer at 14px. Company names may use weight 500 while secondary text remains weight 400. All use the existing Plus Jakarta Sans font and tokens. A fourth 16px company role would be defensible, but the root's simpler three-size choice is approved.

## Content integrity

All seven exact periods must remain, in the existing reverse chronology:

1. Jul–Dec 2026
2. Nov 2024–Jun 2026
3. 2021–2024
4. 2019–2021
5. 2017–2019
6. 2013–2017
7. 2007–2013

The first card should identify **LetsAimIt for Personio** and use the LetsAimIt mark. Keep the supplied title **Lead-to-Cash Consultant**. Salesforce CPQ, Chargebee, Workato and renewal pricing each appear once, partitioned between labels and footer.

Keep the other four actual supplied titles exactly: Principal Product Manager, Product Manager, Lead Product Owner and Senior Technical PM. The source does not resolve PM, so do not expand it into a more specific title. O2C may be expanded to Order-to-Cash for clarity without changing the scope.

The two grouped historical records do not supply job titles. Use **SaaS billing architecture** as a scope heading for Cisco Webex, GoTransverse and Rackspace, retaining pricing catalogs. Keep Wipro, Bristlecone and Korea Telecom with **Order lifecycle and billing integration** in the earliest row. Do not add invented engineering, architecture or seniority titles.

No additional introduction is needed: the current hero already explains the advisory work. Do not add salary, location, employment type, availability, relative posting dates, Save/Apply controls or new CTA copy. This is career history, not a job board.

## Marks and semantics

- Use the existing original LetsAimIt, Pebl, Salesforce, DocuSign and Intuit marks. Keep true brand colours and consistent visual containment.
- Slack belongs to the Salesforce migration scope, not a separate employer identity in that record.
- There are no verified bundled marks for the grouped historical employers. Retain their readable names and leave the logo area unmarked; do not substitute a generic icon or another company's logo.
- Adjacent employer text makes the logos decorative, so empty alt text with explicit image dimensions is suitable.
- Keep one `ol` with seven `li` records. Each role or scope can be an h3 beneath the existing h2. Date ranges are ordinary text; do not invent a `datetime` value for an entire range.
- Topic labels are static spans. Career cards should not have button roles, click handlers, keyboard tab stops or hover movement implying an action.
- The earliest record uses `grid-column: 1 / -1`; visual and assistive reading order stay chronological at every width.

## Responsive composition and wrapping

The maximum 800px experience rail supports three approximately 256px cards with 16px gaps. About 20px card padding retains usable text width. The root's proposed `repeat(auto-fit, minmax(min(100%, 15.5rem), 1fr))` is appropriate: columns follow available width, and enlarged root text reduces the number of columns naturally.

Existing page margins change at 560/561px and 800/801px. Those transitions need explicit checks because the section rail can narrow despite the viewport increasing. Test 320, 390, 560, 561, 768, 800, 801, 1024 and 1440px, plus 200% text. The 15.5rem auto-fit minimum slightly differs from the initial 520/780px suggested thresholds; actual readable containment is the acceptance criterion.

Keep roles at 18px and metadata at 14px. Use `min-width: 0`, normal wrapping and balanced role text; no clamping, ellipsis, fixed text heights or font shrinking. Keep Product Manager together when possible so Manager does not hang alone, but do not force permanent line breaks on wider phones.

Dates may wrap between endpoints. Keep Nov 2024 and Jun 2026 intact where practical, but never apply unbreakable width to the complete range. Tags need normal wrapping and `max-width: 100%`, including at enlarged text. Grouped employer names must remain breakable, with spaces around the GoTransverse / Rackspace separator.

Use equalized minimum card heights and flexible inner space on desktop; let content expand. Phone cards and the earliest row must grow naturally. Verify text, logos, dividers and topics remain inside card edges with no page-level horizontal overflow.

## Cascade, colour and motion

All new selectors should be scoped to `#experience`. A new `.career-grid` avoids legacy `.career-list > li` timeline rules. Explicitly set line-height and margins on new paragraph classes: the existing `.section p:not(...)` rule otherwise applies body line-height 1.7, and global `p + p` adds 20px.

Retain the shared section-title declaration without a local override. Preserve the main ink and muted tokens. Check at least 4.5:1 text contrast against the actual card surfaces in both appearances. The same composition should remain in light and dark; only token-derived surfaces change.

Keep grain faint, decorative, non-interactive and behind the text. No new animation is necessary. Reduced-motion behavior remains unchanged. Forced-colours mode should remove decorative shadows/grain and retain readable system-colour borders and separators without globally disabling colour adjustment.

## Meaningful verification required after implementation

- Compare native DOM outside `#experience` against the v13 baseline; all other markup, text, destinations and ordering must match.
- Keep `content.about.timeline` unchanged and account for every source date, employer, role and scope concept in the rendered section.
- Preserve the current workflow laptops, built-at grid, shared title schema and removed About section and navigation entries.
- Keep unrelated JavaScript and existing asset hashes unchanged. Static career cards need no new global behavior.
- Update the React Experience component and native reference copies, then run the existing build, preservation check and six tests.
- Confirm `#experience` navigation, fragment targets and existing controls still function. Inspect real desktop and phone captures before claiming visual completion.

## Actual initial specialist roster

Every specialist below directly viewed `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-200041).png`.

| Specialist | Focus | Main finding |
| --- | --- | --- |
| /root/experience_quality_lead/q01_content_integrity | Content integrity | Preserve all seven records and all scope concepts; six cards plus earliest row. |
| /root/experience_quality_lead/q02_dates | Chronology | Exact bounded periods, quiet static metadata, endpoint wrapping, no inferred Present badge. |
| /root/experience_quality_lead/q03_brand_attribution | Company identity | LetsAimIt for Personio; verified marks only; grouped employers remain text. |
| /root/experience_quality_lead/q04_role_parsing | Role versus scope | Five supplied titles stay exact; two grouped records must not gain invented titles. |
| /root/experience_quality_lead/q05_first_visitor | Plain English | No redundant intro; expand O2C if desired, preserve unresolved PM and product names. |
| /root/experience_quality_lead/q06_font_schema | Typography | Shared24/22, role18, remaining14; scope cascade and paragraph margins explicitly. |
| /root/experience_quality_lead/q07_title_wrapping | Long text | Separate role/company, balance naturally, keep meaningful phrases, grow cards. |
| /root/experience_quality_lead/q08_phone_containment | Small screens | One readable column on320/390; natural expansion and contained tags/dates at200% text. |
| /root/experience_quality_lead/q09_tablet_transition | Grid thresholds | Use real available rail width; test margin discontinuities and enlarged text. |
| /root/experience_quality_lead/q10_semantics | Accessibility | Single ordered list, static non-focusable cards, decorative marks, correct heading order. |
| /root/experience_quality_lead/q11_dark_motion | Appearance | Same layout in both themes, token contrast, quiet texture and usable forced colours. |
| /root/experience_quality_lead/q12_scope_preservation | Regression scope | Compare outside-section DOM and unchanged assets/JS, then verify React/native parity. |

## Status

All twelve initial quality/reference analyses are complete. Three allocated final quality reviewers are reserved and have not yet been launched. They will review the implemented candidate and final verification evidence when the root agent provides them.

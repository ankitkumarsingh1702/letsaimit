# Experience card revision

Date: 11 December 2026

## Scope and reference

Only `#experience` changes in this revision. The supplied six-card reference sets the repeated layout: a brand/date row, company, role, compact work labels, open space and a ruled footer. The current portfolio supplies the font, blue accent, paper texture, centered section title and section spacing.

The native HTML outside this section is byte-for-byte identical to version 13. The original content file, JavaScript and all existing media/font assets are unchanged. The stylesheet retains its original prefix and adds only selectors scoped to `#experience`.

## Composition

Six recent records form a three-column, two-row grid at the full 800px career rail. The seventh record is a full-width early-career row. All seven records are visible in the original reverse-chronological order; the former earlier-roles disclosure is no longer needed.

Cards use 16px corners, 20px padding and 16px gaps. Their minimum height leaves the reference's open center while allowing content to grow. A 4–7% mix of the existing blue into the paper, fine borders, shallow shadow and 2.5% grain create a quiet material finish. The section itself stays transparent over the page surface.

The grid uses font-relative minimum tracks and auto-fit. It responds to available rail width and text size rather than a fixed number of columns tied only to the viewport. Through 560px, an explicit one-column rule keeps the phone layout stable across the existing rail breakpoint. Date ranges may wrap between endpoints. Lead-to-Cash and Product Manager stay together where space permits. No text is truncated or clamped.

## Final type schema

All text uses the locally hosted Plus Jakarta Sans.

| Role | Size | Weight | Line-height |
| --- | --- | --- | --- |
| Shared section title |24px desktop,22px phone|500|1.35|
| Role or career-scope heading |18px|500|1.45|
| Company |14px|500|1.5|
| Date, work label and footer scope |14px|400|1.5|

This final three-size scheme supersedes the initial design report's optional 16px company suggestion. The common section-heading rule remains unchanged and all nine main headings match in the browser.

## Content and company marks

The supplied roles, employers, dates and work scopes are retained. Work labels and footers partition the existing details without repeating them. O2C is expanded to Order-to-Cash; Senior Technical PM remains unchanged because its full title was not supplied.

LetsAimIt for Personio clearly describes the consulting relationship. Existing LetsAimIt, Pebl, Salesforce, DocuSign and Intuit marks appear at a consistent size. The grouped Cisco Webex / GoTransverse / Rackspace record has no invented logo or job title; its heading is the supplied SaaS billing scope. The earliest Wipro / Bristlecone / Korea Telecom record remains complete.

The career cards are static records with no vacancy, compensation, Save or Apply controls. They add no tab stops or new motion. No generated employer imagery or extra introduction is required.

## Verification

- Native build and React production build pass.
- Native/React body comparison passes, with identical classes, text, attributes and order.
- All 27 stylesheet/asset manifest entries match byte-for-byte.
- All six existing behavior and hydration tests pass.
- Browser checks cover 320,390,560,561,768,800,801,1024 and 1440px widths; dark appearance at 390px; and 200% root text size at 390 and 1440px.
- All six cards and the seventh row fit their section in every check. All normal-text cases have no page overflow. All nine main section headings retain the shared schema. Existing About removal and work-strip caption removal are preserved.
- At 200% root text size, all final 390px and 1440px checks remain contained. Earlier 390px checks with a 371px client width due to visible scrollbars exposed overflow from the unchanged hero and Results content, while Experience still fitted. The earlier evidence is preserved in experience-browser-checks-with-scrollbars.json; this is not a claim of universal whole-page 200% reflow.

The local browser screenshot API timed out. Fresh public screenshots are reviewed separately after publication. Layout measurements are not presented as pixel review. Physical-device and Safari testing are outside this verification.

Evidence: `experience-browser-checks.json`, `experience-scope-check.json`, the two initial review reports and the final review reports.

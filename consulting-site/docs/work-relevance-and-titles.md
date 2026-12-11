# Work visuals, shared section titles and About removal

Revision date: 11 December 2026. Starting publication: version 12, commit `0dd89a13a9921179ffaf47ee4ab2967769ee18ce`.

## Requested scope

The user requested experience-related work-strip imagery and removal of the direct-child caption. During the same revision, they requested that Built and shipped at use the same title schema as About and all other main sections, and that the complete About section be removed. Four actual subagents reviewed artwork relevance, quality, title consistency and removal dependencies.

## Work imagery

Each result panel now contains a complete laptop and its own concise workflow. The hardware is a new generated photograph; all labels and icons are authored HTML/SVG with the existing Plus Jakarta Sans font. The labels describe the approved experience, without invented customer records, prices or analytics:

- DocuSign: Price book → Discount rules → Order ready.
- Salesforce / Slack: Slack contracts → Data checks → Salesforce Billing.
- Pebl: Choose products → Apply pricing → Create quote.

The three result claims, metric qualifiers, company identities and destinations remain. The selected direct-child paragraph is removed. Workflow imagery is decorative and adds no nested links or controls. The native accessible names continue to come from the visible project copy.

The reusable 1254 × 1254 hardware asset is 39,074 bytes as WebP. Its top and bottom fade into the existing pale-blue paper. Screen labels remain sharp HTML at the existing 14px metadata size. Source art and the exact generation prompt are in `source-art/work-strip/`.

## Shared title role

All nine surviving main section titles use `.section-heading > h2`: Plus Jakarta Sans, 24px desktop / 22px phone, weight 500, line-height 1.35, tracking −.02em, primary theme ink and centered alignment. Values come from the existing typography variables. Built and shipped at is now a semantic h2 in that same heading wrapper. Hero, work-panel headings, result figures and disclosure labels keep their separate roles.

## About removal

The complete About section, its collage, introductory copy, captions and coaching link are removed from the rendered site. Its two navigation links and obsolete navigation-data entry are removed. Work experience remains and immediately follows the company grid, with the established section divider and spacing. Its original timeline data is unchanged.

The React About and PhotoCollage components are retained only under `reference/retired-about/`, not imported or rendered. The original image assets and guarded collage utility are retained for provenance; the utility creates no listeners or animation work when the field is absent.

## Verification

- Browser geometry at 320, 390, 768 and 1440px, plus dark appearance at 390px.
- All nine title styles match within each viewport and appearance.
- Every workflow label and result copy fits; images load and remain below copy; no page overflow at normal text size.
- First and last phone panels are fully reachable.
- About, its links, its collage field and the selected caption are absent.
- All remaining fragment destinations exist; Work experience content is unchanged.
- DOM and CSS outside the authorized scopes remain unchanged; existing JavaScript and 25 prior assets retain their bytes.
- React production build, native/React body parity, 27 stylesheet/asset hash checks and all six existing tests pass.

Local screenshot capture timed out. Fresh public desktop (1440 × 2400) and phone (390 × 2400) captures were directly reviewed by root and the art specialist after successful version-13 publication. The workflow labels fit, hardware and paper blend cleanly, the company title matches Work experience and About is absent. The numeric record alone is not pixel inspection. Physical-device and Safari checks are not claimed.

Evidence: `work-relevance-browser-checks.json` and `work-relevance-scope-check.json`.

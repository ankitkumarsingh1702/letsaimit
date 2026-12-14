# Footer v48 grid review

Reviewer: `/root/footer48_grid_review`. Source-only review; no browser or production edits.
Baseline: public v47, native commit `c99654acd559ed6241764b2a84a9b661759f37bf`.

## Confirmed source mismatch

- `dist/style.css`: `.paper` is capped at 960px. Its visual side rails are normally 70px inset, giving an 820px interior rail. At <=800px, the page is viewport minus 32px with 30px rail; at <=560px the page is full viewport.
- `dist/contact-editorial.css`: the section immediately before the Home footer is 820px, capped at parent minus 80px. At <=760px it is parent minus 48px, centered with 24px side margins. Panel text uses 26px padding on desktop, 24px <=760px, 20px horizontal <=480px.
- `dist/pages.css` footer revision: the footer ignores the parent rail using `left:50%`, `width:min(1152px,calc(100vw - 40px))`, and `translateX(-50%)`. On a wide Home page it extends 96px beyond each 960px page edge and 166px beyond each 820px contact edge.
- The footer sheet introduces a third independent rail: 84% capped at 960px on wide layouts, 88% on medium, 92% on narrow. Its offsets drift as the viewport changes instead of following the existing section rail. At maximum width its 960px sheet is 70px wider on each side than Contact.
- Desktop footer tracks are `1fr 1.35fr 1fr 1fr`, so the company column is wider and dividers do not follow evenly repeated columns.
- Services is a real exception: approved `#proof` and `#engage` already use the same 1152px breakout. The v47 footer outer edge consequently aligns with those boards; this does not establish alignment with Home or the page's core reading rail. The site currently has several intentional widths, not one universal grid.

## Preferred minimal correction

Keep the approved textured stage, watermark, shallow notch, sheet layering, type tokens, content, contacts and dialog intact. Correct geometry only.

Use the common page and contact rails as the shared footer foundation:

1. Outer footer/stage: `width:100%` of `#top`, `max-width:none`, normal centered flow (`left:auto`, `transform:none`). This caps the footer at the existing 960px page instead of introducing a viewport breakout on Home. If root decides the Services wide-board continuity is material, retain its outer breakout only for that route while sharing the same inner reading rail; do not widen Home to accommodate the footer.
2. Sheet: explicit `width:820px; max-width:calc(100% - 80px)` rather than 84/88/92%. At viewport <=760px use `width:auto; max-width:none; margin-inline:24px`, matching Contact's external edges. These choices are meaningful existing rails, not newly invented percentage insets.
3. Sheet content padding can match Contact's panel inset: 26px desktop, 24px <=760px, 20px horizontal <=480px. This places the footer's brand, first navigation text and copyright on the same x-position as Contact's text rail while retaining the reference's inset sheet.
4. Four equal desktop tracks with one 24px gutter: `repeat(4,minmax(0,1fr))`. Retain the two-column and one-column reflow for small/enlarged layouts. At an 820px sheet with 26px horizontal padding, four columns have 174px each after three 24px gaps; check the real loaded-font company label. Do not solve any wrapping by reducing the approved24/16/14px type.
5. Keep the fine divider marks centered in the same gutter token. The brand row and legal row should share the exact grid left/right boundary, not separate widths.

## Required focused verification

Measure `#top`, `#contact`, `#footer`, `.footer-stage`, `.footer-sheet`, `.footer-brand-row`, `.footer-columns` and `.legal-row` edges on Home, then Services. Check320/390/760/800/1024/1440 widths, both themes where texture visibility matters, and enlarged root text. Require equal desktop column widths, aligned content row edges, no clipping/overflow, intact 44px CSS target minima and unchanged type roles. The original phone two-column action labels were close to their available measure; confirm LinkedIn and Back to top do not split awkwardly after inset changes.

These are source-derived recommendations, not completed browser tests or a pixel approval.

## Final proposed patch review

I inspected the final native `git diff` against v47 after root implemented the focused fix. At this review checkpoint the only production file changed is `dist/pages.css`: 30 inserted lines and six removed lines.

**Source review passed; no unexpected scope or print regression identified.**

- All changed selectors remain rooted at `#top > .site-footer`. The approved preceding sections, header, markup, assets, theme logic and interaction code are unchanged in the inspected diff.
- Home overrides are inside `@media screen`. Its footer now uses the full existing `#top` width in normal flow. Its 820px sheet and `max-width:calc(100% - 80px)` match Contact's external rail; <=760px switches to `calc(100% - 48px)`, also matching Contact's external edges.
- Services keeps the existing 1152px outer breakout aligned with its wide boards. Its sheet uses explicit total24px/48px insets with the existing960px cap, replacing the former92/88/84% drift.
- Both duplicate wide-layout column declarations now use four equal `minmax(0,1fr)` tracks. The54rem transition and shared gap-based divider placement remain consistent. Home's960px normal root stage reaches that threshold; enlarged-text root sizing preserves the earlier two/one-column fallback.
- Brand row, columns and copyright share the same sheet content boundary. Existing sheet padding is retained; the patch aligns the sheet's external edges with Contact, rather than claiming exact equivalence to Contact's separate inner panel-padding geometry.
- No font role, weight, color, texture, watermark, notch, focus rule, content, link or dialog behavior changes appear in this diff.
- The later `@media print` footer width100%, sheet width100%/max-widthnone and16px padding still apply. Home's screen-only overrides cannot leak into print. Existing forced-colors rules remain untouched.

Root is running the actual16-case browser matrix with page/contact edge checks. This note records source inspection only; it does not claim to have run those cases or inspected new screenshots. Mobile label fit, enlarged-text reflow and measured alignment remain browser verification responsibilities.

## Final recorded browser evidence review

I independently read `footer48/grid-report.json` and inspected the measurement code in `footer48/grid-check.html`. **Final grid CSS approved on source and recorded DOM geometry evidence.** I did not operate the browser or approve screenshot pixels.

The report is complete (`running:false`, completed16/16, zero harness errors). All704 boolean checks pass, all16 issue arrays are empty, all requested routes/widths/root sizes/themes match the actual observed values, and the bundled Plus Jakarta Sans is loaded. The coverage is Home320/390/800/1440 at normal16px root, Services320/1440 at normal16px root, and Home320/1440 at enlarged32px root, each in light and dark.

The new grid checks are meaningful direct DOM comparisons, not nominal CSS-token assertions. The harness reads actual left/right edges using `getBoundingClientRect()`: Home footer versus `#top`, Services footer versus `#engage`, Home sheet versus `#contact`, and brand/legal row versus `.footer-columns`. It also reads all four actual column element widths. Required structure checks separately confirm the footer elements exist. The edge tests allow1px tolerance, while the observed errors are substantially smaller:

- Outer footer/reference edge delta: **0px in every case**.
- Home sheet/Contact edge delta: **0–0.01953125px**.
- Brand/grid/legal internal edge delta: **0px in every case**.
- Maximum column-width spread: **0.01953125px**, consistent with layout rounding.

At1440px normal text, Home measures960px outer stage and820px sheet with four175.0195px tracks. Services measures1151.9922px outer stage and960px sheet with four210.0195px tracks. Home320px uses two108.633px tracks at normal text, then one229.258px track at enlarged text. Home1440px enlarged text reflows to two392.012px tracks. These readings substantiate both the intended common rails and responsive reflow.

No word splits are recorded in any of the160 readable text-node records. The report records zero horizontal overflow, text overlap, text/icon overlap or clipping, with type roles and original destinations preserved. Existing44px CSS target checks pass within their subpixel tolerance; this is not a claim of every measured rectangle being exactly44.000px or larger.

The recorded320px browser viewport has an approximately301px content width after its scrollbar, and the observed DPR is approximately0.8. This is controlled Chrome geometry, not a physical-device or Safari result. Root reports that preview screenshot capture timed out or returned a blank capture. Therefore this approval specifically covers the source and measured layout; it does not claim new visual screenshot inspection, pixel contrast verification or full accessibility conformance.

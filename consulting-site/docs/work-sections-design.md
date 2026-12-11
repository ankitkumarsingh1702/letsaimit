# Selected work and company experience

Revision date: 10 December 2026. Baseline: published version 11, commit `74bf58f108b71c690a941b91f6018afb63f7ec77`.

## Scope

Only the inner work track (`#main > div.work-strip > div`) and the company experience block (`#main > div.reading.built-at`) change. The header, hero, CTA pair, About collage, all other content, original assets and JavaScript stay intact.

## Reference translation

The work-strip reference establishes tall, softly rounded panels with quiet copy above one continuous device scene. The three existing outcomes remain in their original order and link to their original result fragments. One new illustration supplies all three image windows. Its width and offsets include the gutters, so the laptop bezel, hinge and base remain continuous between panels. Screens are deliberately abstract; the visible label says “Illustrative screens”. Exact company identities and result claims are live HTML.

The built-at reference establishes a staggered, centered lattice, a strong central tile and faint outer tiles. Dhiraj’s approved portrait is the center. The five existing company marks surround it. The desktop silhouette has 3/4/5/4/3 tiles; phones retain a compact 2/3/2 composition with all six meaningful tiles. Ghost tiles have no content or interaction. All nine original company names remain readable below the graphic.

## Shared visual rules

| Role | Rule |
| --- | --- |
| Font | Existing locally hosted Plus Jakarta Sans |
| Work panel title | 22px / 500, balanced two-line phrases |
| Work result | 24px / 500; unchanged numeric claims |
| Labels and names | 14px; real text rather than baked into artwork |
| Accent | Existing blue `#2463a6` |
| Work title / result ink | `#193551` / `#163e65` on pale blue |
| Panel surfaces | `#edf4fa` through `#d9eaf6`, with the generated paper texture |
| Grid treatment | Fine blue borders, shallow highlights, faded dashed decorative tiles |

Work panels keep explicit dark text on their pale surfaces in both appearances. The surrounding page and company-name text keep the established light/dark tokens. No new enclosing background panel, status dots, emojis or autoplay are introduced.

## Responsive and interaction behavior

Desktop panels are 300px wide with 14px gutters. On phones, panel width is the smaller of 300px and viewport width minus 72px. Native horizontal scrolling remains; the middle result stays the initial focus of the composition. Edge padding permits both end panels to be fully viewed. Copy regions grow for enlarged text; images remain below the copy and aligned with each other. The company grid reduces decorative cells before shrinking meaningful imagery. Names wrap between complete names and retain 14px text.

The work panels are ordinary anchors with visible text supplying their accessible names. Decorative images are hidden from assistive technology; the real result text stays available. The company graphic adds no tab stops. Existing reduced-motion behavior is retained.

## Validation record

Rendered measurements cover 320, 360, 390, 430, 560, 561, 768, 1024 and 1440px, dark appearance at 390/1440, and 200% root text at 320/390. Normal-size content is contained, each result value stays on one line, the panorama coordinates align, and all nine company names are present. At 200% text, these two revised sections remain contained and the panels grow vertically; document-level overflow still occurs elsewhere in the unchanged page.

All three result destinations were visited through native keyboard/pointer actions. Native ArrowRight moves the phone strip, and both end panels are fully reachable. The React build, DOM/CSS/asset comparison and all six existing interaction/hydration tests pass. Original CSS remains an exact prefix, existing JavaScript is unchanged and all 24 original assets retain their hashes.

Local CUA screenshot capture timed out. Fresh public captures were then obtained after the successful v12 deployment. Root directly inspected the 1440px desktop and 390px phone captures; both sections are readable and contained, the shared panorama aligns, and the portrait-and-logo grid blends with the existing blue paper treatment. Independent design review is recorded separately. These checks do not claim automated pixel equivalence or physical-device/Safari coverage.

The original image-generation prompt and source PNG are retained in `source-art/work-strip/README.md` and `source-art/work-strip/connected-revenue-studio.png`. Production uses the same composition encoded as an 82KB WebP.

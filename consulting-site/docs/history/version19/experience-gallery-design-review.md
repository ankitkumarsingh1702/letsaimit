# Experience gallery translation

Reviewed and implemented 11 December 2026.

## Scope

Only `dist/experience-gallery.css` was authored by this review task. Load it after the existing editorial and experience styles. The current section h2 remains at its established shared size; this revision targets the ordered list beneath it.

## Implemented specification

- Exact supplied accent/tint matrix for location, calendar, wallet, memory, consent, advisor, career, messages, puppy and todos. The eleventh record may reuse location.
- Warm shared paper outside the media; no enclosing article background, border, radius or shadow.
- Media aspect ratio 5:4 and URL reference to `#career-gallery-notch`. Root owns the single exact clipPath definition and SVG artwork.
- Disc size `clamp(44px, 17cqi, 61px)`, right edge aligned, top `calc(80cqi - var(--disc))`, northeast arrow at 43% size, hover shift 1.5px/-1.5px.
- Full-media link hit area uses height 80cqi. Its containing block is the article. Do not add positioned wrappers to the launch link or actions row.
- Three columns above54rem, two through54rem, one through36rem using named container queries. The Experience rail becomes880px so the exact desktop threshold is reachable; the h2 remains centered.
- Card headings20px desktop/tablet and18px phone, weight700, line-height1.25 and tracking-.025em. Summaries/details16px/400/1.55. Dates14px/400 and actions14px/600/1.45.
- Native details opens full-width content beneath the action row. Neighbors remain aligned to their own top. At effective card widths of15rem or less, the two actions stack to protect enlarged text.
- Media alone receives `brightness(.88) saturate(.9)` in dark appearance. Text, action discs and focus indicators use their exact dark tokens without the filter.
- Original logo proportions are retained; no added wells. Root selects official light or dark logo variants according to the artwork background, independently of page appearance. Rackspace and LetsAimIt opaque source backgrounds use CSS blending only.
- Keyboard focus is3px with3px offset. Targets are at least44px high. Reduced motion, forced colors and print rules are included.

## Contrast correction without changing the approved matrix

The supplied light messages pair `#99505B` on `#F7D8DE` computes to4.33:1, below4.5:1 for14px copy. Both requested tokens remain exact. Only that light label uses the supplied ink `#231E20`, which gives12.39:1. The disc still uses the exact rose accent with white arrow at5.75:1. All actual label/disc pairs are now at least4.5:1. See `experience-gallery-contrast.json` for measured values.

## Content and interaction acceptance

1. Give Cisco Webex, GoTransverse and Rackspace separate entries. For consistency, the other grouped period can also use separate Wipro, Bristlecone and Korea Telecom entries. LetsAimIt for Personio remains one consulting relationship.
2. Do not assign unsupported exact dates or job titles. A label such as “2013–2017 period” preserves the shared source interval when individual dates are unavailable.
3. Company names and relevant work are visible outside artwork. Do not use invented product Try, Apply, salary or Save controls.
4. Primary destinations must be real. An Intuit deep link into the collapsed More results block needs to reveal its ancestor details before scrolling, or point to an already visible valid target.
5. Each article should reference its unique h3 via `aria-labelledby`. Decorative media/logos can be hidden from accessibility because nearby text names the company and role.
6. Define the notch once using `clipPathUnits="objectBoundingBox"` and the supplied path. Zero-size SVG definitions remain present; do not use `display:none`.
7. Confirm phone, tablet and desktop geometry, action spacing, open-details height, dark colors, logo prominence and200% text through the parent’s browser QA. This task has not yet claimed browser/pixel validation.

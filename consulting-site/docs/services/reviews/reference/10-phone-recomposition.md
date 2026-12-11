# Reader 10: Phone recomposition

## Observed reference

Directly inspected `image(20261211-090656).png` and read `husshdesignguideline(2).txt`.

The near-square image centers a broad front sheet over two narrower rear sheets. Small vertical offsets and aligned rounded corners establish depth without rotating the readable plane. A thin colored edge appears along the front sheet’s top and left; soft shadows separate pale surfaces. A compact centered dock beneath the stack repeats rounded forms, with one larger middle item. Substantial empty space surrounds both groups inside an enclosing rounded stage.

The reference is a static image. It provides no evidence of mobile breakpoints, dock behavior, sheet switching, disclosure behavior, or keyboard support. Its editor text, app marks, enclosing stage, and saturated blue are visual observations, not approved Services content.

## Services proposals

Recompose the three Strategy, Systems, and Transformation stories into a single vertical sequence on phones. Center the overall sequence and the single merged section heading; retain left alignment for substantive copy. Keep each story’s decorative layered art above its readable title and description, so neither overlap nor tiny text carries information.

At 320px width, begin with 16px side gutters and let text use the remaining width. Bound art to that column, reduce rear-sheet offsets before reducing its readable front plane, and shorten decorative content rather than scaling typography. Keep shadows and colored rims inside the section’s width. Avoid horizontal scrolling, clipped labels, and fixed story heights when disclosures expand.

Borrow the dock’s compact centered rhythm only for a small, clearly labelled group that has a real purpose. Do not introduce a three-icon navigation system solely to imitate the picture. Use native `details` with a meaningful `summary`, such as “Explore Systems capabilities,” and at least a 44px target. Expanded content remains in document flow.

Use Plus Jakarta Sans: h2 24px desktop / 22px phone at 500; story titles 16px at 600; supporting text and controls 14px at 400 or 600. This explicit scale overrides the guideline’s larger defaults. Use open #FAF6F0 / #241F23 canvas with restrained #66254F, #F7C66A, #ED805C, and #BAA0D3 accents; no enclosing card patch or emojis. Preserve approved capabilities without invented products, outcomes, or metrics. Scope all changes to `#services` and its direct header.

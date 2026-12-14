# Reference review 06 — font role translation

## Observed reference

Directly inspected `docs/services/references/document-reference.png`. The document title, short objective label, body copy and composer form a clear hierarchy through weight, alignment and separation. The highlighted edits retain the surrounding text scale. Its pictured toolbar’s “14 pt” setting is interface content, not a website typography specification.

## Source findings

The approved Services and Results guidelines use Plus Jakarta Sans: 24px desktop / 22px phone section headings, 16px genuine item titles and metrics, and 14px descriptions, labels and controls. Current scoped styles implement the 16px and 14px roles in rem units. Results detail text already stays 14px, including its contextual figures.

One routing risk is concrete: `dist/section-headings.css` applies the shared heading contract to `.section-heading > h2` only. A new semantic Services-page `h1` would need the same explicit visual contract; otherwise inherited heading rules could introduce oversized type.

## Recommendation

Reuse the shared 24/22px heading treatment for the route title and section titles. Keep engagement names and result figures at 16px, and every explanation at 14px. Use weight, line height and spacing for emphasis; do not add another size to make the dedicated page feel larger. Removing Results disclosures should expose the existing detail text without enlarging it. Verify the route heading, nested detail copy and enlarged-text reflow in the browser.

This is image/source review only; no browser or pixel verification was performed.

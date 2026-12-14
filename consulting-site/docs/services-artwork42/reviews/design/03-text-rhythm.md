# Text rhythm review

The reference reads as one broad, continuous central passage. Current v41 instead balances three separate paragraphs, each restarting centrally with a 12px gap. That produces three small text islands inside an oversized surrounding composition. Increasing type is unnecessary.

Retain Plus Jakarta Sans, 14px desktop/12px phone copy, 16px category titles, and the 24px/22px page title. Keep Strategy, Systems, and Transformation as three separate articles, with each title immediately above its own composition. Preserve all nine approved paragraphs verbatim.

**Desktop:** visually join each article’s three paragraphs into one passage. Keep the semantic `<p>` elements but use `display: inline`, remove paragraph margins, and insert an actual space between elements in the generated HTML. Each colored service name already provides a clear change of subject. Put wrapping on `.service-prose`; remove per-paragraph `text-wrap: balance`. Prefer `text-wrap: pretty` and natural wrapping, without manual line breaks or justification. A balanced short paragraph can be substantially narrower than its allowed measure.

The three passages contain 90, 78, and 86 words including service names. At the existing 14px size, they can form roughly five or six continuous lines. Keep the prose around 780–840px, occupying 84–88% of a roughly 920–1000px composition. Reducing the outer canvas is more effective than stretching readable copy across 1120px. Let each category have its natural height; equal fixed heights manufacture empty space.

Use approximately 1.65–1.7 line height. Keep highlights inline and allow long names to wrap with cloned backgrounds.

**Phone:** restore three block paragraphs with 8–10px gaps and full available width. Keep natural wrapping and 1.7 leading; a continuous centered passage becomes difficult to track at narrow widths. Retain centered alignment if reference fidelity requires it. Avoid forced equal line counts, minimum heights, or a narrow nested text column.

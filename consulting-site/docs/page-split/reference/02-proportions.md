# Reference review 02 — proportions

Image inspected: `docs/services/references/layers-reference.png`.

## Observed reference pattern

The supplied service screenshot places three illustrated systems beside one another, with generous space between each diagram and its label. The other UI references use a dominant central document or panel, compact layered depth, and supporting controls close to that object. Their useful transferable feature is the relationship between content and illustration, not their large surrounding blank canvas.

## Current source

`services.js` keeps each category introduction and first capability together. At the 880px rail, `services-editorial.css` gives the overview a flexible 556px text column, a 24px gutter and 300px artwork. `align-items: center` balances their heights. The remaining capabilities share two equal columns below, avoiding a long empty space beside a short diagram. All three groups remain sequential.

## Recommendation for the new page

Retain those proportions when moving Services to `/services/`. A dedicated page does not require enlarging artwork, fonts or section padding. Keep essential explanations in the wider text column and preserve the existing 14px body, 16px item heading and 24/22px section-heading roles. Reuse the compact layered illustrations and approved palette. The restored engagement options should use their actual text height, with no artificial card minimum height to imitate the reference canvas.

This is a reference and source review. Browser geometry, phone rendering and visual verification were not performed by this reviewer.

# Reference 03 — Left text width

## Observed reference

Inspected `docs/services/references/document-reference.png`. Its document body occupies most of the useful foreground width. The small floating prompt overlaps the lower edge; it does not force the main explanation into a narrow side column. The reference's useful lesson is that reading content owns the composition, while decorative depth supports it.

## Current source

`services.js` places the category, short introduction and first capability together. At the 880px rail, `services-editorial.css` allocates 556px to this text, 24px to the gutter and 300px to the illustration. The remaining capabilities receive stable paired widths below. Every title and bullet is ordinary visible HTML. Body text stays 14px with 1.55 line height; genuine item headings stay 16px.

## Route recommendation

Keep these proportions when moving the section to `/services/`. A dedicated page is not a reason to enlarge the illustration or impose equal columns: that would reduce useful reading width. Preserve natural wrapping and `text-wrap: pretty`; do not insert manual line breaks or truncate long capability descriptions. Below the existing 44rem container breakpoint, keep the introduction and all capabilities in one uninterrupted text sequence before the diagram.

Use the same principle for restored engagement options: title, short explanation and concrete deliverable should form one compact reading block. Avoid a short paragraph beside a tall decorative card.

This is an image and source review. No browser geometry or physical-device verification was performed.

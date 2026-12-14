# Reference 05 — Typography across both pages

## Observed reference

Directly inspected `docs/references/mia-portfolio-reference.png`. The portfolio establishes hierarchy through a prominent personal introduction, modest section labels, compact body copy and restrained action labels. The mobile preview preserves those relationships rather than introducing a separate typographic style. The image supports a consistent hierarchy; it does not establish precise font measurements or justify copying its hero scale into ordinary content.

## Source finding

`docs/design-guidelines/services.md` specifies bundled Plus Jakarta Sans, 24px/22px section headings, 16px category/capability headings and 14px supporting text. `dist/section-headings.css` already centralizes section-title weight, line height, tracking, centering and the selection highlight. Reading copy remains left aligned within the centered section.

## Recommendation

Moving Services to its own route should preserve this same type system. Use a genuine page heading without creating another oversized display role. If the existing Services heading becomes an `h1`, ensure its semantic change still receives the shared 24px/22px visual tokens: the current shared selector explicitly targets `h2`.

Results figures and engagement names should stay at the existing 16px item-title role; explanations, qualifiers, navigation labels and deliverables remain 14px. Use weight and spacing for hierarchy. Keep all essential text visible, with natural wrapping and no transforms or truncation to make labels fit.

**Verification boundary:** actual reference-image inspection and source review only; no browser, pixel-difference or device test was performed.

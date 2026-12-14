# Large-text and narrow-width review

I read BRIEF.md, CANDIDATE.md and baseline/services.md and inspected the supplied reference image. Its centered text and selective pastel highlights support the proposal; its expansive surrounding space should not become fixed-height staging. The candidate’s 0.75rem type, unitless 1.75 leading and inline categories provide a sensible starting point.

Three acceptance checks:

1. At 200% text enlargement, verify all nine paragraphs remain complete and selectable, with line-height scaling proportionally from the 12px/21px baseline. Every group and paragraph must grow naturally without fixed heights, clipping or overlap.
2. At a 320 CSS-pixel viewport, repeat the enlargement check and verify no horizontal page scrolling. The paragraph rail must fit the available width, including gutters, and long vendor names must wrap naturally.
3. Verify each inline category, separator and opening paragraph wraps together in readable order. Wrapped highlights must preserve text visibility without nowrap, ellipsis or truncation.

Unresolved risk: these are acceptance criteria; browser geometry and enlarged-text rendering remain unverified.

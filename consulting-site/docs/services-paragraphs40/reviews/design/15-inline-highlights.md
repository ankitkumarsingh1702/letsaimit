# Inline service highlights

**Checks and observation.** Read the brief, candidate, baseline documentation/CSS, and portfolio-editorial-consistency skill; actually viewed the supplied PNG. Its selected words sit on tight, flat pastel rectangles. Corners are square, text remains dominant, and punctuation sits outside the highlighted phrase. There are no chip outlines, pill shapes, or interaction cues.

**Proposal.** Use a decorative `span`, rather than `mark`: these are permanent service labels, not passages marked for relevance to a search or annotation. Preserve meaning through the visible names and semibold weight, independently of color. Keep the full stop outside:

```html
<span class="service-name">Product &amp; Pricing Strategy</span>.
```

```css
#services .service-name {
  display: inline;
  font-size: inherit;
  line-height: inherit;
  font-weight: 600;
  color: inherit;
  background: var(--service-highlight);
  padding: 0 .16em;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  text-decoration: none;
  white-space: normal;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}
```

Set the group variable to honey `#FCE7C3`, orchid `#EFE6F2`, and blush `#F4DCE2`; dark equivalents are `#49382B`, `#35293D`, and `#503548`. Inherit primary ink. Avoid inline-block, nonbreaking spaces, pointer cursors, roles, and tabindex. Cloned backgrounds retain square padding when long names wrap naturally; vertical padding would unnecessarily inflate their visual footprint.

**Unresolved risk.** No browser rendering was tested. Inspect the two longest names at phone width and enlarged text; confirm semibold labels remain identifiable when forced colors removes their backgrounds.

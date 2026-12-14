# Creativity04 — phone alignment (DRAFT)

Actually viewed `image(20261213-202318).png` and read the complete guideline. Read `results.js`, current `dist/results-editorial.css` again after the logo update, services HTML, and inherited editorial, base, pages, and section-heading CSS. Source review only; no rendered screenshot claims.

**Concrete bug:** `section-headings.css` changes `--portfolio-title-size` to `1.375rem` below 560px. Consequently “Results” is 22px at 320/390px, violating the fixed 24px requirement. Scope this exact correction to proof:

```css
#proof.results-editorial {
  --portfolio-title-size: 24px;
}
```

The 16px phone margins win against later `pages.css` shorthand by specificity. With border-box sizing, 320/390px viewports leave 288/358px cards and 240/310px text widths. The updated one-column header gives metrics that full width; grouped spans permit sensible wrapping. Logos sit above the text area, while the centered tack remains independent. No additional source-forced horizontal overflow was found; the background stays 8px inside phone edges. Preserve intrinsic heights, breakpoint columns, desktop 48px center offsets, paper/tack/logo/number treatment, and all copy.

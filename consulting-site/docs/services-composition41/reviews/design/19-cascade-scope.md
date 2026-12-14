# 19 — Cascade and scoped stage width

Viewed the uploaded reference: annotations need a broad stage surrounding centered copy. In `dist/services/index.html`, `pages.css` follows `services-editorial.css`; its rules restore 760px width, parent-relative maximum width, and phone margins. Bare `#services` loses. The 960px `.paper` requires explicit breakout centering.

Use this stronger selector in `services-editorial.css`:

```css
[data-page="services"] #main > #services.service-editorial {
  --services-stage: min(1120px, calc(100vw - 40px));
  width: var(--services-stage);
  max-width: none;
  margin-inline: calc((100% - var(--services-stage)) / 2);
}
```

The extra class beats later section and `:is(#services,…)` rules without `!important`. Below 560px, change only `--services-stage` to `calc(100vw - 32px)` using that same selector; add no inner gutter. Replace the scoped 480px prose cap with `min(100%, 840px)`. Keep block margins, heading size, and sibling selectors intact. Leave `.paper`, `#main`, header, other sections, footer, and their markup unchanged. Existing ancestor overflow does not clip the breakout.

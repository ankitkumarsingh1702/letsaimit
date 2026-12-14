# DRAFT — frame/logo contrast

Actually viewed the supplied reference image and read the complete guideline, current `results.js`, `dist/results-editorial.css`, theme tokens in `dist/editorial.css`, and built services markup. Also inspected SVG asset fills.

Keep the ivory logo wells and unfiltered artwork in both themes: Personio contains black paths; replacing its well with the dark card token would materially reduce visibility. The current wells separate authentic marks from every colored frame.

Highest supported improvement: the frame’s inset highlight remains ivory at 50% opacity in dark mode, despite the existing dark highlight token being 13%. **Inference pending root’s screenshot QA:** this bright rim competes with ivory brand tiles and makes frames look plastic. Apply only:

```css
:root[data-theme="dark"] #proof .result-company {
  box-shadow: 0 3px 5px rgb(35 30 32 / .07),
    0 12px 24px rgb(35 30 32 / .10),
    inset 0 1px 0 var(--editorial-highlight);
}
```

Preserve title, typography, six complete cards, logo placement, and 48px stagger. No rendered-state claim or tests.

# Thumbtack material review

Actually viewed the reference PNG with `view_image`; read the full guideline, `results.js`, and `dist/results-editorial.css`. Assessment below is source inference; no rendered draft screenshot was supplied.

The reference has a compact moulded cap, distinct flared base, restrained upper-left highlight, and soft shadow attached beneath the base. Current gradients consistently imply upper-left lighting, and all three parts exist. No clipping is declared on the card or pin in this stylesheet.

Highest fidelity improvement: separate contact from cast shadow. The current whole-pin drop shadow plus cap and foot exterior shadows risks a muddy, floating silhouette. Retain the cap’s inset highlights, remove its final exterior shadow, and use:

```css
#proof .result-pin {
  filter: drop-shadow(2px 4px 3px rgb(35 30 32 / .18));
}
#proof .result-pin-foot {
  box-shadow: inset 0 -2px 1px rgb(35 30 32 / .20),
              0 1px 1px rgb(35 30 32 / .30);
}
```

The cap currently covers eleven of the neck’s fifteen vertical pixels; confirm the remaining collar reads clearly at actual size before changing geometry. Preserve all typography, palette, identity, and copy.

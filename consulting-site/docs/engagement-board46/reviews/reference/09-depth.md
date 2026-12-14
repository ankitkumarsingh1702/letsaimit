# 09 — Depth and layered surfaces

Observed: The outer application sheet casts a broad, soft shadow, strongest below. A thin border defines the inset board without another strong elevation. The rail is mostly flat; one lightly outlined task card lifts subtly. Small darker chips nest inside colored bars, while translucent tails remain visually behind them.

Adaptation: Keep one warm-paper assembly. Use `--editorial-shadow` for restrained outer elevation and `--editorial-border` for the inset board and rail divider. Reserve an `inset 0 1px 0 var(--editorial-highlight)` edge for the real CTA or compact leading tabs. Let palette changes establish ribbon layers; keep four reading lanes flat and paragraphs in normal flow. Existing tokens already provide lighter highlights and deeper shadows in dark mode. Remove decorative shadows in forced colors.

Risk: Independent floating cards, heavy bevels or repeated large shadows would fragment the reference architecture and overpower the preserved heading.

Verified: personally viewed the reference image and read guideline/native sources.

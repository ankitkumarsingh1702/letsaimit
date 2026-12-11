# Q16 — Text wrapping and overflow

Source review only; no screenshots or browser observations. Reviewed current Services markup, shared headings, stylesheet order, and inherited rules.

**Primary risk: migration records at narrow desktop widths.** With a 16px root, three columns start above the 752px container breakpoint (approximately 897px viewport). At that point each story is `(753 − 64) / 3 = 229.7px`. Artwork padding consumes 18px; sheet padding/borders consume 32px. Each record label receives `(229.7 − 18 − 32 − 16 − 12) / 2 = 75.8px`. “Subscriptions” has no internal break opportunity or wrapping fallback. `min-width:0` permits narrow tracks but does not break the word, creating a credible connector/label overlap risk. At maximum desktop width the tracks reach 97px. Font advance measurement was unavailable; this is a source risk, not a confirmed rendered defect.

**Phone/tablet:** single-column artwork is capped at 300px, giving 111px record tracks; at a 320px viewport they receive 101px. Consider retaining single-column layout until migration labels fit, or stacking each Source/Target record in narrow artwork. Keep 14px labels.

**Heading, capabilities, controls:** one merged h2; highlighted “billing” is an atomic inline-block with 4px margins matching its decoration. Normal whitespace and balanced wrapping remain available. Nine capability titles and 27 bullets are present. Titles use 16px/600 and natural spaces; bullets additionally use `overflow-wrap:break-word`. Summary reserves 42px for padding, gap, and fixed chevron, leaving approximately 188px at the narrowest desktop track. No visible nowrap, fixed text heights, or shrink-to-fit typography found.

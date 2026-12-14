# Reviewer 04 — Closing line width

Canonical agent: `/root/hero35_reference_orchestrator/reference04_closing_width`

## Evidence actually viewed

- `/workspace/scratch/ebccf2f20296/upload/image(20261213-134329).png` — architectural poster, viewed with `view_image`.
- `/workspace/scratch/ebccf2f20296/upload/image(20261213-134836).png` — city/handshake artwork, viewed with `view_image`.
- Read the current `build.mjs` headline markup and `dist/hero-editorial.css`; no live implementation screenshot was inspected.

## Observed facts

The reference’s **CLEAR VISION** closes almost the full visual width of **ONE**, while using substantially shorter capitals. Its long two-word phrase supplies that width naturally. **INVOICE.** contains fewer letters, so transplanting the reference’s small closing size cannot reproduce the same width with unchanged Plus Jakarta Sans proportions.

Current source sets **PAID** to 4.4 times the kicker size, while **INVOICE.** inherits the kicker size with `.06em` tracking. This makes the closing text structurally much smaller than the focal word. The headline and description currently specify left alignment.

The handshake reference has an airy skyline with a central handshake and broad white negative space. That supports a quiet, blended lower image rather than a second headline-sized visual block.

## Recommendation

Center the four lines **FROM / FIRST LEAD TO / PAID / INVOICE.** on one axis. Keep **PAID** dominant, but give **INVOICE.** its own responsive font size. Start around 55–60% of PAID’s size, weight 700, normal tracking, then adjust the font size until the closing line approaches PAID’s optical width. This is a proposed starting range, not a measured font-width result. Accept a slightly narrower closing line if exact equality makes it compete with PAID.

The useful reference principle is a broad closing baseline; the exact small-letter/large-letter ratio cannot transfer unchanged. Avoid horizontal transforms, forced character distribution, or large tracking. Center the period-bearing line optically without stretching its glyphs.

Retain the exact headline “From first lead to paid invoice.” and intro “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” Keep the portrait above, remove the advisor badge, integrate centered CTAs, retain ivory/plum/blush, and fade the lower artwork into ivory.

No browser tests or rendered measurements performed. A font-metric extraction attempt failed because the local WOFF2 decoder lacks Brotli.

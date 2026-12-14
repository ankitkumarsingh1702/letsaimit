# Type, grid and color findings

**Blockers: none in this bounded source/report review.**

`viewport-report.json` contains 10 completed measured cases: light/dark at requested widths 320, 390, 800 and 1440px, plus light/dark at 390px with a 32px root font. Every check passes; every issues array is empty; harness errors are zero.

Fields and submit text measure 16px; labels, status and social text measure 14px at the normal root. Enlarged cases measure 32px/28px respectively. The shared heading remains 24px desktop and 22px phone, scaling to 44px in the enlarged phone cases; `contact-editorial.css` adds no heading override.

Name/Company have equal desktop columns and stack on narrow containers; fields remain within the surface. The source preserves the 820px rail, 40px desktop allowance and 24px phone margins. Contact/footer left and right edges differ by at most 0.020px in the report. Page and local-control overflow checks pass.

Calculated from the actual `editorial.css` sRGB tokens:

| Pair | Light | Dark |
| --- | ---: | ---: |
| Primary ink / paper | 15.26:1 | 15.44:1 |
| Muted ink / paper | 7.36:1 | 10.14:1 |
| Action ink / primary background | 10.44:1 | 15.65:1 |
| Focus accent / paper | 10.04:1 | 9.48:1 |

Labels sit on the contact gradient. Conservative source-color bounds across both gradient stops, allowing full adverse contact-grain opacity, estimate label contrast at least 13.58:1 light / 13.31:1 dark; muted status at least 6.55:1 / 8.74:1. These are calculated source bounds, not pixel-sampled rendering measurements. Keyboard traversal is explicitly unperformed in this report.

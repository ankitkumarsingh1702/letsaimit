# Reference review 10 — Faint texture continuity

## Observed reference

Inspected `docs/services/references/ambient-light-reference.png` directly. A pale continuous background carries a localized soft light field beneath one raised interface. Fine vertical guide lines remain secondary. Reading text sits on a calm foreground surface; the light effect does not become a repeating pattern across the text. The reference's green wash and white panel are not the portfolio palette.

## Current source

`editorial.css` already gives the body and `.paper` one shared editorial surface. Its existing grain is restrained at `.042` opacity in light appearance and `.035` in dark appearance. Services adds a masked diagonal hatch at `.025` only behind the diagram, plus a localized brand-tone radial field. These decorative pseudo-elements use `pointer-events: none`; reading copy uses opaque ink tokens. Results inherits the paper without an enclosing background panel.

## Route recommendation

Keep one `.paper` shell and the same shared styles on `/services/`. Avoid nesting paper overlays, which would compound the grain, or adding a separate wash behind each moved section. Preserve the warm canvas and use existing plum, honey, coral and violet only within established artwork. The restored engagement options need clear separators and readable text, not another texture system. Do not add dot grids, emoji or opacity to a parent that contains reading copy.

Source and reference review only; no browser or device verification was performed.

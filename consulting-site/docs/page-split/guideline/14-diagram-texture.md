# 14 — Diagram texture

**Clean.** The source matches `docs/design-guidelines/services.md` (“Exact palette and material”).

`dist/services-editorial.css:127–145` confines the 135° hatch to a radial mask at 2.5% opacity and places it behind artwork; the ambient wash fades from a 20% tone mix, with dark-mode opacity reduced to 0.7. Sheets retain 1px edges, an inset highlight and restrained 11%/8% contact shadows (`146–158`). All three backsheets preserve 7px offsets (`159–165`, `251–258`, `295–302`).

Warm foreground paper follows `--editorial-card` (`dist/editorial.css:9,55`); plum/violet/coral/gold accents remain palette tokens. Text inherits full-opacity ink (`dist/services-editorial.css:106–126`): opacity affects decorative pseudo-elements/rules, not label ancestors.

**Limitation:** Source-only audit; perceived texture and layering were not independently rechecked visually.

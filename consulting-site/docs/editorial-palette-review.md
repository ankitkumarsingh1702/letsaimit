# Editorial palette review

## Scope and provenance

The color layer is implemented in `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/editorial.css`.

Its source is the user-supplied `Pasted text(5).txt`, specifically §2.1 (semantic surface and ink colors), §2.2 (hero/poster colors), §2.3 (selection highlight), and applicable ink/focus/border roles in §2.4D. Values were transcribed from the supplied tables. The guideline's Hushh branding, wordmark, footer structure and expanded typography scale were intentionally excluded because the user's requested change concerns the color system of Dhiraj's existing portfolio.

Existing Plus Jakarta Sans sizes, weights, text wrapping, content, layout, controls, logo asset bytes and responsive breakpoints are retained. The new stylesheet does not set font sizes, font weights, line heights, letter spacing, margins, padding, component widths, or grid layout. The selection treatment has decorative absolute-positioned border and corner handles around the existing `paid invoice.` span.

Load the stylesheet after `style.css` and before the Experience-specific override. Explicit `html[data-theme="dark"]` values scope the dark palette. The root agent owns initial OS preference and theme-toggle logic.

## Surface choices

- Primary light paper: `#FAF6F0`; dark paper: `#241F23`.
- Header and footer retain transparent backgrounds on the continuous page surface. This intentionally favors the user's request to blend backgrounds over the guideline's alternate white header and separate footer swatch. Header/footer text, muted copy and borders still use the supplied role-specific palette.
- Existing continuous paper grain is retained and made neutral, with low opacity. No extra container is introduced.
- The hero drafting grid is 28px on desktop and 24px on phone, with the existing radial mask. Grid colors are exactly 8% plum / 9% pale rose.
- The existing headline selection uses blush fill, plum/rose ink, supplied selection frame, and four 5px coral corner handles.
- Primary CTA label: plum with ivory text in light mode; ivory with dark ink in dark mode. Secondary label: warm card surface with a clear neutral border.
- Work-strip panels use restrained honey, orchid and blush tints. Their text labels remain HTML and their three workflow steps remain unchanged.
- Laptop pixels are not rewritten. CSS `grayscale(1)` plus `mix-blend-mode: multiply` removes the embedded blue cast while preserving the existing image and layout. Dark mode deliberately renders a subdued hardware silhouette; this should be visually reviewed at desktop and phone sizes.
- Footer copy, input fields, dialog, toast, selection and focus rings use the same tokens. Focus outlines are 3px plum/rose.

## Measured contrast

Ratios below were calculated from the actual declared sRGB hex values using relative luminance and `(Llighter + 0.05) / (Ldarker + 0.05)`. They were not copied from the guideline. The table applies to flat text/surface pairs, not the decorative texture or photographic pixels.

| Actual pair | Light | Dark |
| --- | ---: | ---: |
| Main ink / primary paper | 15.26:1 | 15.44:1 |
| Muted copy / primary paper | 7.36:1 | 10.14:1 |
| Accent / primary paper | 10.04:1 | 9.48:1 |
| Primary hero CTA text / fill | 10.44:1 | 15.65:1 |
| Secondary hero CTA text / fill | 15.83:1 | 13.85:1 |
| Selection text / fill | 8.33:1 | 8.40:1 |
| Hero badge text / honey-soft fill | 5.46:1 | 7.03:1 |
| Input placeholder / soft field fill | 6.78:1 | 8.41:1 |
| Footer legal text / actual continuous paper | 5.17:1 | 7.27:1 |
| Muted panel copy / full honey tint | 6.55:1 | 6.97:1 |
| Muted panel copy / full orchid tint | 6.52:1 | 8.55:1 |
| Muted panel copy / full blush tint | 6.11:1 | 6.76:1 |
| Accent metric / full blush tint | 8.33:1 | 6.31:1 |
| Selection frame / selection fill | 4.08:1 | 3.84:1 |

The panel gradient starts at the primary alternate paper and ends at its assigned tint. The table includes the full-strength tint endpoints, which are the lower-contrast endpoints for the declared text colors.

One supplied figure differs slightly from recalculation: light accent `#66254F` on actual `#FAF6F0` paper is **10.04:1**, whereas the guideline states 10.22:1. The implementation uses the supplied colors, and this review reports the recalculated ratio.

## Verification status

The stylesheet was inspected against the active source selectors to override earlier hardcoded blue values and dark-specific selector specificity. No typography or component layout tokens changed. CSS parser dependencies were unavailable in the scratch runtime; the root agent owns browser CSS parsing, rendered light/dark screenshots, focus behavior and deployment verification. Source modifications from this agent are limited to `dist/editorial.css`; this review document is scratch-only.

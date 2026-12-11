# Recommendations redesign — lead 2 materials and palette review

## Scope and evidence

Six new readers personally opened the supplied image using `view_image`. Each received a distinct material or palette focus. All six used `fork_turns: none`, with no model override and no descendants. At most two readers were active concurrently. This lead also inspected the reference and read the existing site source. Work was read-only except for this report.

- Reference: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.
- Reference image: 1200 × 1200px; the centered composer is approximately 900 × 678px.
- App source: `dist/editorial.css`, `dist/style.css`, `dist/index.html`, and `content.js`.
- Authorized redesign scope: only `#recommendations`; all other sections and shared type rules remain unchanged.
- Existing content: six authentic recommendations. Use only the existing general LinkedIn recommendations destination.
- Type roles: Plus Jakarta Sans, section title 24px desktop / 22px phone, names 16px, quote / role / controls 14px.
- Required translation: three visible company-mark/person-selector tiles per group, all six quotes reachable with real Previous/Next controls, and all six quotes present without JavaScript.
- Exclude: pure white surfaces, emoji, fabricated people, fake composer controls, and invented author URLs.

## Exact reader roster

| Reader | Canonical agent identifier | Distinct assigned focus | Inspection status |
| --- | --- | --- | --- |
| 7 | `/root/recommendations_lead_2/reader_07_warm_paper` | warm-paper translation | Actual image inspected; report complete |
| 8 | `/root/recommendations_lead_2/reader_08_palette` | plum, honey, and coral palette blend | Actual image inspected; report complete |
| 9 | `/root/recommendations_lead_2/reader_09_edges` | surface edges and shadows | Actual image inspected; report complete |
| 10 | `/root/recommendations_lead_2/reader_10_grain` | grain scale and restraint | Actual image inspected; report complete |
| 11 | `/root/recommendations_lead_2/reader_11_dark` | dark-theme contrast | Actual image inspected; report complete |
| 12 | `/root/recommendations_lead_2/reader_12_brand_material` | company-mark and initials tile material | Actual image inspected; report complete |

## Six individual reports

The reports below retain each reader’s independent proposal. The lead synthesis resolves their differing surface suggestions into one direction; these are analysis recommendations, not implemented or browser-tested changes.

### Reader 7 — warm-paper translation

Image inspected: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.

The reference shows a rounded shell, three approximately 160px visual tiles, left-aligned text, and a deeply inset footer tray. Translate that structure into a 900px-wide composer using `#fffaf4` over `#faf6f0`, a `#f4ece4` tray, and the stylesheet’s plum border/shadow. Use plum `#66254f`, honey `#f7c66a`, and coral `#ed805c` for tile accents; avoid `--editorial-card-pure`.

Three selectable initials/company-mark tiles can introduce one full authentic quote, with working previous/next controls and the existing LinkedIn destination inside the tray. Keep all six quotations reachable. Apply Plus Jakarta at 24px/22px for the title, 16px for names, and 14px for quotations, roles, and controls. Scope changes to `#recommendations` and inherit dark-theme tokens.

Risks: rigid 678px height can clip longer text; logos can imply corporate endorsement; decorative composer controls create false affordances. Preserve the desktop proportions while allowing height to grow on phones.

### Reader 8 — plum, honey, and coral palette blend

Image inspected: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.

I observed a roughly 900×678 rounded composer on a gray field, three square visual tiles in a left-aligned row, generous text space beneath, and a separately inset footer tray. For #recommendations, retain that architecture using source colors from editorial.css: plum **#66254f** for the composer, honey-soft **#fce7c3** for the quote plane, honey **#f7c66a** for initials, and coral **#ed805c** or deep coral **#c14b5b** for tile accents. Company marks plus initials can occupy the three tiles without inventing portraits. Ink **#231e20** works on honey and coral; plum on coral reaches only approximately **4.04:1**, insufficient for normal 14px text, while plum/honey reaches **6.82:1**. Keep coral decorative, avoid milky overlays and white logo boxes, and use a restrained plum shadow. Preserve six authentic quotes; apply Plus Jakarta at 24/22px titles, 16px names, and 14px supporting text. Footer actions must be real.

### Reader 9 — surface edges and shadows

Image inspected: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.

**Observed:** The 900 × 678 composer has approximately 54px corner radii, an unoutlined outer edge, and a broad, soft shadow concentrated below it. The three approximately 160px media positions sit directly on the main surface; the outer images have roughly 30px radii, while the middle illustration has an exposed silhouette. The footer sits approximately 15px inside the shell, with a pale inset surface, approximately 40px corners, and a fine perimeter line. Nested controls create smaller material layers without competing shadows.

**Scoped proposal:** Under `#recommendations` only, use `--editorial-card` for the shell and `--editorial-card-soft` for its footer, with `--editorial-border` defining the inset edge. Apply `0 26px 54px var(--editorial-shadow)` to the shell alone. Use 48px/30px shell radii and 28px/22px tile radii for desktop/phone. Plum, honey, and coral can distinguish authentic initials/company tiles; retain six quotes and functional navigation.

### Reader 10 — grain scale and restraint

Image inspected: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.

The reference visibly uses smooth material: its 900×678 rounded composer, three image tiles, left-aligned text, and inset footer gain depth from borders and soft shadows. Grain is an optional addition, not an observed feature.

Translate the surface to warm paper `#faf6f0`, with plum `#66254f`, honey `#f7c66a`, and coral `#ed805c` confined to the three visual tiles. If texture is desired, propose a repeating 180×180px monochrome SVG, `baseFrequency=".8"`, two octaves, and `.018` opacity, capped at `.025`. These are starting values, not tested settings.

Confine texture to tile backgrounds through clipped, pointer-inert pseudo-elements below content. Keep quotes, names, controls, and the footer crisp; avoid opacity or filters on their containers. Existing global paper grain is `.042`, so avoid accumulating overlays. Scope changes to `#recommendations`, preserve all six authentic quotes, and retain Plus Jakarta Sans at title 24/22px, names 16px, and other text 14px.

### Reader 11 — dark-theme contrast

Image inspected: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.

The reference’s hierarchy comes from a broad rounded shell, three adjacent tiles, generous left-aligned text, and a distinctly inset footer. Preserve those relationships in the 900×678 composition.

For dark mode, `dist/editorial.css` already supplies the needed Hushh materials: shell `--editorial-card` **#2e272d**, footer tray `--editorial-card-soft` **#352c34**, primary text `--editorial-ink` **#fff8f5**, and secondary text `--editorial-muted` **#d6c9d1**. Use existing pink **#f2b6c5** for selection and coral **#f7a584** sparingly. Avoid the white primary-button background. Source-only contrast calculations against the tray give muted text **8.41:1**, pink **7.86:1**, coral **6.83:1**, but plum **#8f376b only 1.87:1**; reserve plum for decoration and keep text fully opaque. Preserve Plus Jakarta title 24/22px, names 16px, and quotes, roles, controls 14px. Keep all six authentic quotes and functional controls.

### Reader 12 — company-mark and initials tile material

Image inspected: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png`.

**Material finding:** The reference gives its three image areas visual weight through saturated artwork and soft silhouettes, with almost no decorative framing. The outer portraits read as rounded squares; the middle portrait is a cutout. Company marks therefore need a consistent colored support surface to achieve comparable weight.

Use a matte warm-paper tile: `--editorial-card` (`#fffaf4`) over the section’s `--editorial-paper` (`#faf6f0`), with a restrained `--editorial-honey-soft` (`#fce7c3`) wash. Keep marks centered, uncropped, and in their source colors and proportions. A plum selection rim (`#66254f`) and a small coral state accent (`#ed805c`) can identify the selected recommender without changing the mark itself. Apply this same material to honest initials. These colors come from `dist/editorial.css`.

## Lead synthesis — resolved material direction

### Keep warm paper continuous

Use the existing `--editorial-paper` for the main reading plane and a subtly warmer `--editorial-card-soft` for the inset footer. The section should sit naturally on the portfolio’s continuous paper while the rounded silhouette and shallow edge establish the composer. Do not introduce a white container or a separate enclosing color patch.

Readers 7, 9, and 12 proposed the nearly white `--editorial-card` surface; reader 8 proposed a saturated plum shell. Those alternatives are not the selected direction. The first would risk reading as the prohibited white panel, while the second would make a large saturated block compete with the portfolio. Concentrate plum, honey, and coral in the three visual tiles and meaningful selected states.

| Material or role | Light theme source | Dark theme source | Recommended use |
| --- | --- | --- | --- |
| Continuous paper | `--editorial-paper: #faf6f0` | `--editorial-paper: #241f23` | Main reading plane, with no new section-wide backdrop |
| Inset footer | `--editorial-card-soft: #f4ece4` | `--editorial-card-soft: #352c34` | One gently separated nested control surface |
| Blush material | `--editorial-accent-soft: #f4dce2` | `--editorial-accent-soft: #503548` | Selected tile or limited inset emphasis |
| Honey material | `--editorial-honey-soft: #fce7c3` | `--editorial-honey-soft: #49382b` | Warm tile support without a white logo box |
| Accent text / selection | `--editorial-accent: #66254f` | `--editorial-accent: #f2b6c5` | Selected label and focus/selection edge |
| Coral artwork | `--editorial-poster-coral: #ed805c` | `--editorial-poster-coral: #f7a584` | Small decorative color shapes; not the default 14px text color |
| Primary / secondary text | `#231e20` / `#574f53` | `#fff8f5` / `#d6c9d1` | Fully opaque quotation and attribution |

Use theme variables through scoped selectors rather than redefining root tokens. The existing global dark primary-button token is near white; a text link or tinted control within this section is more consistent with the requested surface direction.

### Let the existing geometry carry the depth

The reference depends on one broad radius, three equal visual footprints, an aligned text column, and a footer nested close to the shell edge. It does not need many embossed layers. Its footer inset is approximately 15px, shallower than the roughly 40px content inset; preserve that distinction. Keep one broad soft shadow beneath the main shell, a fine theme-aware footer border, and no independent heavy shadows on every tile or control.

Use the approximately 900 × 678 proportion as a desktop visual guide, never a fixed-height constraint. Retain generous space between the tiles, quotation, and footer while allowing authentic quotes and role descriptions to determine height. Keep the section heading centered and its shared rules unchanged; keep internal quote and attribution text left aligned. Phone layouts must retain three visible tiles and let the footer wrap without reducing the approved type sizes.

### Treat grain as optional

The supplied image is visibly smooth. Fine grain is an adaptation to the portfolio, not reference evidence. The current editorial layer already sets global paper grain to `.042` in light theme and `.035` in dark theme with a 180px repeat. Do not add another whole-panel texture.

If an additional material cue is useful, start with a clipped tile-only monochrome texture at about `.018` opacity, below the mark and initials. This is an untested starting point. Keep texture out of the text and controls; do not lower text-container opacity, add blending to quotations, or apply filters to source brand marks. Skip the added texture if the existing paper grain is already visible at normal scale.

### Use honest imagery with enough visual weight

The reference images occupy substantial, equal square footprints. Tiny floating company logos alone would lose that visual mass. Give each mark a consistent matte honey/blush support surface; pair it with the authentic recommender’s initials or name so that two recommenders connected to the same company remain distinct. Keep marks contained at their original proportions and colors. Do not crop or recolor trademarks to manufacture uniformity.

The available relevant marks are `pebl.png`, `salesforce-original.svg`, `docusign.png`, and `intuit.png` in `dist/assets/brands`. The six authentic attributions provide the context for using them; no verified portraits are available. Present these as individual colleagues’ recommendations and preserve their original role wording. A company mark must not turn the personal quote into a new claim of corporate endorsement.

Three visible person selectors per group are compatible with the reference. Previous/Next should reach all six real quotations. Retain all six in the document without JavaScript and use only the existing general LinkedIn recommendations CTA. Do not invent individual profile or quote URLs.

### Source-calculated contrast checks

These ratios were calculated from the unmodified solid color values using relative luminance. They are not browser measurements and do not account for texture, transparency, image pixels, or actual compositing.

| Foreground | Background | Contrast | Implication for the 14px role |
| --- | --- | ---: | --- |
| Ink `#231e20` | Warm soft card `#f4ece4` | 14.06:1 | Strong reading contrast |
| Muted `#574f53` | Warm soft card `#f4ece4` | 6.78:1 | Suitable for roles and metadata |
| Plum `#66254f` | Warm soft card `#f4ece4` | 9.25:1 | Suitable for meaningful selection text |
| Plum `#66254f` | Honey `#f7c66a` | 6.82:1 | Suitable for initials or selection labels |
| Plum `#66254f` | Coral `#ed805c` | 4.04:1 | Below the 4.5:1 target; do not use for small text |
| Ink `#231e20` | Coral `#ed805c` | 6.14:1 | Prefer ink if text must cross solid coral |
| Dark primary text `#fff8f5` | Dark soft card `#352c34` | 12.81:1 | Strong reading contrast |
| Dark muted text `#d6c9d1` | Dark soft card `#352c34` | 8.41:1 | Suitable for attribution |
| Dark accent `#f2b6c5` | Dark soft card `#352c34` | 7.86:1 | Suitable for selected labels |
| Dark muted text `#d6c9d1` | Dark blush `#503548` | 6.76:1 | Suitable on a tinted selected surface |

Dark plum `#8f376b` is an artwork color rather than readable small text on the dark tray. Apply selected and focus states through the existing lighter dark accent, a clear edge, and an actual selected-state indicator. Color alone should not be the only indication.

## Handoff boundary

This report and six actual image inspections are complete. No application source, stylesheet, asset, browser state, build artifact, or non-recommendations section was changed by this lead or its readers. No rendering, device, keyboard, or live contrast verification is claimed. The parent can implement the resolved direction and verify the resulting scoped composition in the browser.


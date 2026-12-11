# Contact redesign — lead 2

## Scope and evidence

Lead: `/root/contact_lead_2`. This review concerns color, material, depth, typography, alignment, and reference fidelity inside `#contact`. It does not change application files or operate a browser.

All six fresh child agents were actually created with `fork_turns: none`. At most two children were active at once. Each child viewed the actual supplied image through `view_image` and reported the source files it read. The lead also viewed the image and read the palette, type guidance, existing contact markup, and relevant styles.

Reference: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-160337).png`.

Actual source reviewed:

- `dist/editorial.css`: semantic palette, dark-theme variants, existing paper grain, highlight and shadow tokens.
- `docs/design-guidelines/recommendations.md`: Plus Jakarta Sans 24/22–16–14px contract, rem sizing, paper-noise opacity and material restraint.
- `dist/style.css`: existing generic body/subheading sizes, form styles, contact disclosure, paper-noise SVG and shared heading rules.
- `dist/recommendations-editorial.css`: concrete reuse of local grain, semantic tint mixes, and scoped rem roles.
- `build.mjs`: unchanged shared contact header, direct email, Copy email, native Write a note disclosure, Prepare email action, honest draft explanation, and separate footer.

## Exact child roster

| Order | Child agent | Focus | Actual image viewed | Source read |
| --- | --- | --- | --- | --- |
| 1 | `/root/contact_lead_2/color_translation` | Color translation | Yes | `dist/editorial.css`; `docs/design-guidelines/recommendations.md` |
| 2 | `/root/contact_lead_2/fine_grain_material` | Fine grain material | Yes | `dist/editorial.css`; `docs/design-guidelines/recommendations.md` |
| 3 | `/root/contact_lead_2/light_shadow_depth` | Light and shadow depth | Yes | `dist/editorial.css`; `docs/design-guidelines/recommendations.md` |
| 4 | `/root/contact_lead_2/type_hierarchy` | 24/22–16–14px hierarchy | Yes | `dist/editorial.css`; `docs/design-guidelines/recommendations.md`; relevant `dist/style.css` |
| 5 | `/root/contact_lead_2/heading_label_alignment` | Heading and label alignment | Yes | `dist/editorial.css`; `docs/design-guidelines/recommendations.md`; contact markup in `build.mjs`; relevant `dist/style.css` |
| 6 | `/root/contact_lead_2/human_taste_fidelity` | Human taste and reference fidelity | Yes | `dist/editorial.css`; `docs/design-guidelines/recommendations.md` |

Concurrency sequence: children 1 and 2 started together; child 3 followed completion of 1; child 4 followed completion of 2; child 5 followed completion of 3; child 6 followed completion of 4. Child 6 completed before child 5. No additional children were created.

## Exact child reports

The following report bodies are preserved as returned. Each separates visual observations from proposed adaptation. Verification lines are separate from the 80–120 word report bodies.

### 1. Color translation

**Observed reference:** A saturated blue panel grades from navy above to cyan below; a pale-gray utility panel provides contrast. The glossy blue badge repeats the brand hue, while oversized lettering nearly disappears into the background.

**Adaptation:** Translate blue through `--editorial-poster-plum` (#66254f), `--editorial-poster-deep-coral` (#c14b5b), and `--editorial-poster-coral` (#ed805c). Keep plum beneath pale identity copy and concentrate coral elsewhere. Use `--editorial-paper` (#faf6f0) for the utility surface, `--editorial-ink` (#231e20) for content, and `--editorial-card-soft` (#f4ece4) for controls. Give the envelope plum/coral shading and a paper-colored glyph. Make the decorative wordmark a faint ink/paper blend; retain theme tokens and unchanged shared header/footer colors.

**Verification:** Viewed the actual reference image; read `dist/editorial.css` and `docs/design-guidelines/recommendations.md`.

### 2. Fine grain material

**Observed reference:** Fine, even grain gives the blue brand panel a printed quality, while the utility surface stays nearly smooth. The glossy raised badge and faint oversized wordmark remain distinct because surrounding texture is restrained.

**Adaptation:** Reuse the established local paper-noise SVG over the saturated plum/coral panel and warm paper utility panel, below all content. Follow the recommendations’ 0.055 light / 0.045 dark opacity as ceilings, avoiding doubled grain from the existing page overlay. Keep noise static, pointer-transparent and hidden in forced colors. Preserve clean form fields, readable text and crisp envelope edges; the wordmark should feel faintly printed without reducing contact-content contrast.

**Verification:** Actual reference image viewed; relevant `dist/editorial.css` source and complete `docs/design-guidelines/recommendations.md` read.

### 3. Light and shadow depth

**Observed reference:** The blue badge tilts counterclockwise, crosses the panel’s upper edge, and reads as a molded tile. Bright upper-left edges, a darker lower-right rim, and a soft shadow beneath/right establish thickness without a hard outline.

**Adaptation:** Place a decorative envelope tile at the warm-paper panel’s top-right, proposed at 6rem desktop/4.5rem phone with −12° rotation. Use a coral-to-plum face, warm-paper envelope, thin inset upper-left highlight, and darker lower-right bevel. Combine a tight contact shadow with a restrained diffuse shadow using `--editorial-shadow`; avoid heavy black. Reserve clearance from controls, preserve shared typography and footer, and keep the lower wordmark flat.

**Verification:** Viewed `upload/image(20261211-160337).png`; read `dist/editorial.css` and `docs/design-guidelines/recommendations.md`.

### 4. Type hierarchy

**Observed reference:** The oversized, low-contrast Kresna wordmark remains readable and dominates through scale. Its quiet color does not remove its typographic role beneath the smaller functional text.

**Adaptation:** Reject oversized outlined LetsAimIt lettering: original-font artwork and `aria-hidden` do not resolve the visible hierarchy violation. Use a subdued, nonreadable brand silhouette instead. Preserve “Get in touch” in Plus Jakarta Sans at 1.5rem desktop/1.375rem phone; genuine headings at 1rem; every other visible text element at .875rem. Explicit contact-scoped sizes are needed because existing body/subheading tokens are larger. Let the centered 1:2 plum/coral and warm-paper composition, spacing, and raised envelope establish emphasis; preserve the email, Copy email, Write a note form, and footer.

**Verification:** Viewed the supplied image; read `editorial.css`, `recommendations.md`, and relevant `style.css` rules.

### 5. Heading and label alignment

**Observed reference:** The identity and utility tiles share a top edge; headings, links and form align to local left edges, with generous separation between groups.

**Adaptation:** Keep “Get in touch” centered and unchanged above the centered 1:2 plum/coral–paper split. Use 28px panel padding, 8px label-to-field gaps and 24px group gaps. Left-align email/Copy email and native Write a note; retain draft behavior. Reserve upper-right clearance for the raised envelope. Below 560px, stack panels with 18px padding and wrapping labels. Plus Jakarta Sans: 1.5rem/1.375rem h2, 1rem genuine headings, .875rem body/controls. Preserve other sections/footer; exclude white, emoji and subscription claims.

**Verification:** Viewed and emitted `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-160337).png`; read `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/editorial.css`, `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/docs/design-guidelines/recommendations.md`, contact markup in `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/build.mjs`, and relevant contact/heading rules in `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/dist/style.css`.

### 6. Human taste and reference fidelity

**Observed reference:** The polish comes from a narrow saturated brand field beside a broad, quiet utility surface, matched heights, a tight seam, generous internal space, and one raised emblem crossing the upper edge. Texture supports the color; it never competes with content.

**Adaptation:** Center the 1:2 plum/coral and warm-paper composition beneath the unchanged “Get in touch” heading. Keep the email, Copy email, and native Write a note interaction plainly aligned. Give only the top-right envelope badge convincing depth: crisp bevel, modest tilt, short directional shadow. Use a faint, nonreadable brand silhouette below, avoiding oversized lettering. Preserve Plus Jakarta Sans, the specified rem scale, footer, and other sections.

**Verification:** Viewed the supplied reference image; read `dist/editorial.css` and `docs/design-guidelines/recommendations.md`.

## Lead synthesis and concrete decisions

### Color and contrast

Use the existing poster palette for the brand panel: plum `--editorial-poster-plum`, deep coral `--editorial-poster-deep-coral`, and coral `--editorial-poster-coral`. The root accepted a stable plum backing beneath all pale identity and supporting copy, with brighter coral restricted to an unoccupied corner and mixed no more than 18% into plum. This keeps the decorative glow from replacing the text’s darker backing. Use a quiet blend of `--editorial-paper` and the existing honey tint for the broad utility surface, and `--editorial-card-soft` for field fills. Use existing ink and muted tokens for utility text. Do not select `--editorial-card-pure` or import the reference’s pure-white canvas.

The lead computed the following flat-color ratios from the light-theme source hex values using sRGB relative luminance. These are source-color calculations, not measurements of an implemented gradient or browser rendering.

| Pair | Computed ratio | Consequence |
| --- | --- | --- |
| Paper `#faf6f0` / plum `#66254f` | 10.04:1 | Reliable backing for pale brand copy. |
| Paper `#faf6f0` / deep coral `#c14b5b` | 4.41:1 | Do not rely on this region as the backing for all 14px copy. |
| Paper `#faf6f0` / coral `#ed805c` | 2.49:1 | Keep bright coral in decorative areas away from pale copy. |
| Paper `#faf6f0` / ink `#231e20` | 15.26:1 | Use semantic ink on the utility surface. |

Preserve semantic theme behavior. The light-theme contrast calculations do not validate dark mode; its token combinations still require review when implemented.

### Grain and depth

Reuse the local 180px paper-noise SVG rather than fetching or generating a new texture. The recommendations section’s 0.055 light / 0.045 dark opacity provides an upper bound for the new local layer. Keep the utility area quieter than the saturated panel. Do not stack multiple visible noise treatments over the same opaque surface. Grain stays below text, ignores pointer events, remains static, and disappears in forced colors.

Give convincing depth to one object: the decorative envelope badge at the utility panel’s upper-right. Start at 6rem desktop and 4.5rem phone with −12° rotation, adjusting only if the actual layout shows poor clearance. Use a coral/plum face, warm-paper envelope, a restrained upper-left edge highlight, darker lower-right bevel, short contact shadow, and soft directional shadow. `--editorial-shadow` and `--editorial-highlight` supply the shared material language. The panel itself should remain shallow. The envelope must not appear interactive or cover the header, labels, form controls, or focus outlines.

### Typography and the lower decorative treatment

Preserve the shared “Get in touch” header and its current introductory sentence. Keep every actual contact text role in Plus Jakarta Sans:

| Role | Desktop | Phone |
| --- | --- | --- |
| Existing shared h2 | `1.5rem` / 24px | `1.375rem` / 22px |
| Genuine internal heading, if used | `1rem` / 16px | `1rem` / 16px |
| Identity support, body, links, labels, inputs, placeholders, status, disclosure and buttons | `.875rem` / 14px | `.875rem` / 14px |

Scope those roles to `#contact`. Existing generic `--body: 1rem` and `--sub: 1.125rem` cannot safely supply the requested contact scale. Do not alter global tokens or other sections to solve this component’s type.

The oversized readable reference wordmark conflicts with the user’s strict visible hierarchy. Converting LetsAimIt lettering to paths or adding `aria-hidden` does not change its visual effect. The root accepted the review’s objection and selected a faint envelope-fold graphic beneath the composition, using the same simple mail geometry as the raised corner badge. This preserves the reference’s broad, quiet artwork base without giant readable letters. Actual identity stays at 16px; supporting text, labels and fields stay at 14px. The early reports’ suggestions about a faint wordmark address color and texture only; this explicit typography decision takes precedence. The lower mail artwork stays flat and decorative so the corner badge remains the single object with pronounced depth.

### Alignment and genuine function

Center the split composition beneath the centered shared header. On desktop, use a 1:2 brand/utility division with a narrow seam, matched upper edges, and consistent local left edges. Start with 28px internal padding and 24px group spacing, then preserve the spacing rhythm as the content expands. Keep labels close to fields with an 8px gap. Leave enough clear space at the utility panel’s upper-right for the badge.

On phone, stack the two panels, reduce internal padding to 18px, and allow natural label, email, and control wrapping. The 560px breakpoint is a proposed starting point aligned with the existing stylesheet, not a tested fit threshold. Avoid fixed content height or absolute positioning for functional content; opening Write a note must expand the layout normally.

Keep the actual email and Copy email adjacent in the reading order. Retain the native Write a note disclosure and existing form, including Prepare email, “Opens a draft in your email app. You review it and press send,” the status region, and copy-message fallback. Do not introduce the reference’s newsletter function, scripted handwriting, extra novelty icons, or a send-success claim. Preserve the separate footer and every other section.

## Completion record

Six children created; six actual-image reviews completed; six report bodies received. Only this design-review file was authored by this lead. No application changes, browser claims, deployment claims, or visual acceptance claims are made.

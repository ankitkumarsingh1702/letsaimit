# v34 final texture and creative audit

## Result

**Six new reviewer agents completed this bounded audit. No confirmed source-level blocker remains in the final reviewed revision.** The internal texture contains recognizable architectural features, the exterior construction drawing uses meaningful asymmetry, and the live typography retains Dhiraj's existing words, font, and identity.

The audit found one concrete issue under the user's editorial standard: the previous light-theme texture overlap calculated to **4.247333:1**, below the project's **4.5:1 requirement for every primary text**, including the large focal word. ROOT corrected the texture opacity and stroke widths. Both texture reviewers independently reread the revised source and confirmed that its modeled worst overlap now reaches **4.751277885:1 in light mode** and **5.601794:1 in dark mode**. The earlier large-text 3:1 acceptance rationale is superseded by the user's stricter requirement.

**This is an actual-reference-image and source audit, not a rendered v34 visual approval.** There was no accepted v34 screenshot available to these reviewers. Final optical balance, apparent texture density, antialiasing, and pixel-level similarity remain outside the evidence.

## Review identity and boundaries

- Coordinator: `/root/type34_texture_orchestrator`.
- Exactly **six NEW reviewer identities** were created, with **no more than two active child reviewers at any time**. Calculation follow-ups reused the existing light/dark reviewers; they did not create additional reviewers.
- Every reviewer actually opened `/workspace/scratch/ebccf2f20296/upload/image(20261213-131538).png` with `view_image` and emitted the image before inspecting relevant source.
- Reviewers performed read-only source and artifact inspection. They did not run a browser, build, git operation, new behavior test, or source mutation, and did not create subreviewers.
- Intended change boundary: `#main > section.hero.reading > div.hero-poster > div`, containing the headline and introduction. The portrait, advisor label, CTA, eight other main sections, and services remain governed by the recorded preservation checks.

### Final source identity

| File | Bytes | SHA-256 |
|---|---:|---|
| `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/dist/hero-editorial.css` | 14,283 | `00e3c26c1b196104eb2464983a2f7d803031915ac042bc244ea3ce4b87a09b26` |
| `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react/public/hero-editorial.css` | 14,283 | `00e3c26c1b196104eb2464983a2f7d803031915ac042bc244ea3ce4b87a09b26` |

The first four primary reviews began against the previous 14,285-byte stylesheet, SHA-256 `d7fb1e15e1ce69d5c642b1bd65e853b6be2a1a0273a3f645ae05e0c16cd8be2e`. During this audit ROOT changed the two texture groups from width `.7` / opacity `.21` and width `.6` / opacity `.14` to width `1` / opacity `.18` and width `.7` / opacity `.12`. The existing light/dark reviewers independently confirmed the final source and calculations. The final human-taste and responsive-scope reviewers inspected the revised source. The coordinator also independently read and hashed both final files. Architectural paths, live words, hierarchy, and exterior geometry remained the subject of the final source findings below.

## Exact six-reviewer register

| Canonical reviewer | Actual reference viewing | Focus | Concrete finding |
|---|---|---|---|
| `/root/type34_texture_orchestrator/texture_light` | Confirmed via `view_image` before source inspection | Light-theme texture and legibility | Opaque plum preserves the focal silhouette; the ivory plan contains walls, door swings, stairs, ticks, and crosses. Independently confirmed the revised 4.751277885:1 overlap against ivory. |
| `/root/type34_texture_orchestrator/texture_dark` | Confirmed via `view_image` before source inspection | Dark-theme texture, theme paths, and fallbacks | Charcoal plan strokes adapt to a blush opaque base. Saved, system, and explicit theme paths reach the same selector. Independently confirmed revised 5.601794:1 overlap against charcoal. |
| `/root/type34_texture_orchestrator/creative_architecture` | Confirmed via `view_image` before source inspection | Architectural specificity and exterior composition | Paired irregular walls, five door constructions, two stair groups, and attached rail marks form a substantive architectural treatment; the unequal extensions avoid a uniform rectangular frame. |
| `/root/type34_texture_orchestrator/reference_fidelity` | Confirmed via `view_image` before source inspection | Reference hierarchy, typography, and honest fidelity | The two setup rows, dominant textured focal word, and smaller signoff carry the reference's hierarchy into live local-font text. Natural INVOICE width remains a real difference from the reference. |
| `/root/type34_texture_orchestrator/human_taste` | Confirmed via `view_image` before source inspection | Editorial coherence and reader meaning | PAID receives meaningful commercial emphasis; the full introduction explains the service. The architecture metaphor corresponds to connecting pricing, quotes, and billing without adding another brand or claim. |
| `/root/type34_texture_orchestrator/responsive_scope` | Confirmed via `view_image` before source inspection | Responsive hierarchy, parity, and strict scope | Final native/React CSS matches. Container ceilings, reduced small-screen extensions, and explicit fallbacks are present. Existing ROOT artifacts support geometry and preservation, with larger-root reflow accurately distinguished from uniform doubling. |

## Confirmed source findings

### 1. The focal texture has specific architectural content

The SVG at `dist/hero-editorial.css` line 10, with its dark-color counterpart at line 17, combines a sparse structural grid with offset, paired wall runs through unequal room shapes. It includes five quarter-circle door-swing constructions, two groups of repeated stair treads, inset rectangles, dimension ticks, and registration crosses. The door arcs and irregular wall paths distinguish it from a generic grid texture.

The final primary group uses **stroke width 1 at 18% opacity**; the secondary group uses **stroke width 0.7 at 12% opacity**. At lines 105–112, the focal word has an opaque `--editorial-accent` background under the SVG, with both clipped to the live glyphs. The complete opaque base preserves the filled silhouette; the fine detail does not make PAID a hollow outline.

### 2. Exterior construction marks are deliberately composed

The mask SVG at line 11 has main rails at **x=33 and x=572**, different vertical starting and ending positions, short secondary rails, unequal measurement spans, arrowheads, cross marks, and filled registration dots. The crosses and dots share the rail coordinates, so their attachment is encoded deliberately.

Lines 85–104 give the setup, bridge, focal word, and signoff different horizontal extensions. The lead extension ends well short of the group width, while the other rows extend by different amounts. This echoes the reference's changing measurement spans without introducing dimension numerals, another logo, or a new business claim. Source inspection confirms that the marks exist and attach to the intended source rails; it does not establish their final optical appearance.

### 3. Hierarchy and reading order remain live and coherent

`build.mjs` lines 63–66 retain four live headline spans in natural reading order:

1. From
2. first lead to
3. paid
4. invoice.

Line 67 retains the complete introduction: **“I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.”** The introduction remains separate body text, with no wording removed to make the composition fit.

The supporting headline size is `clamp(1.5rem, 4vw, 2.5rem)` and the nominal focal size is 4.4 times that value. At a 16px root this configures 24–40px supporting type and 105.6–176px focal type, before the `18cqw` and `42cqw` ceilings. PAID alone has weight 800 and the architectural fill. The introduction uses `1rem`, weight 400, and line-height 1.55. The max-content wrapper is centered, while the headline and matching-width introduction share a left reading edge. Source: `hero-editorial.css` lines 5–7, 47–61, 74–100, and 114–120.

The local Plus Jakarta Sans declaration remains in `dist/style.css` line 1 and the heading explicitly names it at `hero-editorial.css` line 57. Letter-spacing remains moderate, and no glyph-stretch transform or replacement display font conceals the natural word shapes.

### 4. The identity is a portfolio adaptation of the reference

The viewed reference supplies a four-tier headline, a large plan-filled word, and asymmetric drafting details. The final source transfers those ideas into the existing warm ivory, plum, and charcoal palette. PAID is a meaningful focal word for the approved sentence, and the plain-language introduction explains its professional context.

The copy block introduces no other brand, skyline, logo, emoji, invented metric, or replacement slogan. This is a source-supported editorial interpretation of the reference. It is not evidence of literal visual reproduction.

### 5. Theme and fallback handling preserve readable ink

Light mode uses plum `#66254F` on ivory `#FAF6F0`, with ivory plan strokes. Dark mode uses blush `#F2B6C5` on charcoal `#241F23`, with charcoal plan strokes. The dark root selector changes the plan stroke color. `build.mjs` line 105 sets a saved or system theme before stylesheet loading; `dist/app.js` handles OS changes, restored pages, and explicit toggling. Theme tokens are in `dist/editorial.css`.

The transparent text-fill declaration is confined to the text-clipping support block. Without that support, inherited accent-colored glyphs remain. Unsupported masks hide the exterior mask. Forced colors remove decoration and explicitly restore `CanvasText`, including WebKit text fill. Print removes decoration and restores black headline ink. Source: `hero-editorial.css` lines 61, 105–113, 159, and 166–177.

## Closed contrast finding

The project acceptance threshold is **4.5:1 for all primary text**, including PAID. The two SVG group opacities can overlap, so the modeled maximum plan opacity is:

`1 − (1 − 0.18) × (1 − 0.12) = 0.2784`.

The calculations composite the paper-colored strokes over the opaque accent in sRGB, then use the unrounded blended values for relative-luminance contrast against the page color. The coordinator and the corresponding texture reviewer independently calculated each result.

| Theme | Opaque glyph base | Canvas and stroke | Maximum-overlap RGB | Rounded color | Overlap contrast | Base contrast |
|---|---|---|---|---|---:|---:|
| Light | `#66254F` | `#FAF6F0` | `(143.2032, 95.1856, 123.8224)` | `#8F5F7C` | **4.751277885:1** | 10.041442:1 |
| Dark | `#F2B6C5` | `#241F23` | `(184.6496, 139.9616, 151.8992)` | `#B98C98` | **5.601794:1** | 9.475087:1 |

The prior `.21` and `.14` groups combined to `.3206`; their light overlap was 4.247333:1 and missed the project target. That source issue is **corrected in the final hash above**. The revised stroke widths accompany lower opacity; they do not alter the words or exterior geometry. These calculations establish modeled interior overlap contrast, not rasterized edge appearance or perceived texture visibility.

## Responsive and scope evidence

The responsive reviewer read existing ROOT artifacts and did not rerun their checks.

- `docs/hero-type34/browser-layout.json` contains nine cases, all recording zero horizontal overflow and absolute copy-center offsets below 0.02px. Normal-root measurements at actual widths 320, 390, 560, 561, 767, and 1280px retain four unbroken headline rows. The case named for 768px records an actual measured width of 767px.
- The full introduction takes three lines through the measured 767px case and two at 1280px.
- At 320px with a 32px root, PAID and INVOICE remain whole, while the bridge wraps to `first / lead to` and the full introduction uses seven lines. Supporting text is approximately 45.5906px and PAID 106.378px because the focal container ceiling applies. This is reflow with a larger root size; it is **not uniform 200% enlargement of every tier**.
- Source at `hero-editorial.css` lines 161–165 limits the exterior mask and bridge/signoff extensions to 22px per side at widths up to 360px; the focal extension uses 16px.
- `docs/hero-type34/scoped-revision-check.json` records preservation against v33: outside-headline-and-intro content unchanged; exact portrait, advisor label, and actions; all eight other main titles retained; byte-identical services HTML; nine services and 27 bullets; exact CTA style rules.
- `docs/hero-type34/preservation-report.json` records native/React equivalence for both pages, 49 identical assets/stylesheets, byte-for-byte CSS, and no added layout wrappers. The coordinator and responsive reviewer independently verified the final hero CSS hashes, while the broader parity results remain ROOT's evidence.

## Remaining evidence limits

The natural INVOICE signoff is approximately **52% of PAID's width**, whereas the reference's CLEAR VISION is approximately **102% of ONE's width**. These supplied measurements are prior review evidence, not new measurements by this group. The shorter signoff is a real compositional difference. The final source keeps natural letterforms and moderate spacing rather than disguising that difference with stretching, extreme tracking, or a new font.

All six reviewers saw the actual reference. None saw an accepted rendered v34 screenshot. They therefore did not approve pixel fidelity or claim that the thin plan features have been visually confirmed at final screen sizes. No screenshot-dependent concern has been elevated into an unsupported blocker. The final determination is bounded to confirmed source structure, revised contrast arithmetic, current CSS identity, and the separately attributed ROOT layout and preservation evidence.

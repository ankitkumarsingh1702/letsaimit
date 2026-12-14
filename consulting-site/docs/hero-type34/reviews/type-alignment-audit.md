# Candidate v34 — type, parity, and alignment audit

## Finding

The final source makes a substantive move toward the supplied architectural composition: four tiers, one dominant third tier, natural Plus Jakarta Sans lettering, an internally left-aligned assembly, actual plan-like drawing inside `PAID`, and asymmetric dimensions outside it. The audit identified concrete improvements that root implemented: the 4.4× focal scale, extra separation after `FROM`, outward main drafting rails, and a mask-support fallback.

This is **not a pixel-accuracy or optical signoff**. No accepted current candidate screenshot was available to this branch. Natural `INVOICE.` remains approximately half the focal width, while the reference's last line spans approximately its focal width. That difference cannot be removed honestly while preserving the approved wording, shared supporting size, and unstretched bundled font.

## Scope and evidence

- Exactly **eight newly spawned reviewers** are listed below: two type-sizing, two consistency/parity, and four alignment/gravity reviewers. No prior v32/v33 reviewers or the separate 24 reference readers are counted. At most two of this branch's children were active together.
- Every reviewer actually opened `/workspace/scratch/ebccf2f20296/upload/image(20261213-131538).png` with `view_image`; the orchestrator also viewed it.
- Work was read-only source, image, and font inspection. This branch performed **no browser actions, builds, git operations, or source edits**. This report is its sole written deliverable.
- Native inputs: `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/build.mjs`, `dist/index.html`, `dist/hero-editorial.css`, supporting styles, and bundled font. The task's `nativebuild.mjs` name was absent; `build.mjs` is the actual builder.
- React inputs: `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react/src/components/Hero.jsx`, `public/hero-editorial.css`, corresponding assets/styles, and `reference/current-published/hero-editorial.css`.
- Root's saved runtime record, read as **root's evidence rather than this branch's tests**: `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/docs/hero-type34/browser-layout.json`.

## Exact eight-reviewer roster and actual results

| Canonical reviewer | Assigned task | Actual result |
|---|---|---|
| `/root/type34_type_orchestrator/type_scale_reference` | Type sizing 1: reference ink bounds, ratios, natural font widths | Viewed the actual reference and inspected initial 4× source/font. Measured reference rows at approximately 172×36, 394×37, 400×161, and 407×37 px; visible gaps approximately 34/26/30 px. Identified the short natural signoff as the principal silhouette limitation. Distinguished font-table calculations from browser measurements. |
| `/root/type34_type_orchestrator/type_scale_responsive` | Type sizing 2: responsive hierarchy, lineboxes, 200% behavior | Viewed reference; evaluated the 4.4× proposal against root's font metrics. Supported 4.4× as closer to the reference; calculated added focal linebox height of 8.45 px on phones and 14.08 px at maximum size. Correctly flagged that container ceilings preserve fit without doubling every headline tier. Its source snapshot preceded implementation of 4.4×. |
| `/root/type34_type_orchestrator/parity_markup_copy` | Consistency 1: native/React markup, exact copy, reading order | Viewed reference; found matching selected subtrees in builder, native output, and React. One `h1`, four ordered spans, full unchanged introduction, ordinary whitespace, and matching shared wrapper. No source-level markup/copy parity defect found. |
| `/root/type34_type_orchestrator/parity_css_font` | Consistency 2: styles, bundled font, cascade, decorative fallbacks | Viewed reference; found native/React public/reference CSS and bundled font parity, hero overrides last in the cascade, and implemented 4.4×/architectural treatment. Identified a conditional non-mask fallback gap; root later added the guard. Forced-colors/print restore solid lettering. |
| `/root/type34_type_orchestrator/alignment_horizontal_gravity` | Alignment 1: common edge, horizontal weight, rail clearance | Viewed reference; verified centered-wrapper/left-aligned-copy source geometry. Calculated that original SVG rails at 51/548 sat near small-letter ink. Proposed 33/572 plus attached marks; root implemented this after the review, and reviewer 7 verified it. Preserved natural lettering and the shared left edge. |
| `/root/type34_type_orchestrator/alignment_vertical_rhythm` | Alignment 2: visible gaps, lineboxes, intro attachment | Viewed reference and current 4.4× source. Found `.1em` after `FROM` gives an estimated first gap of 27.6 px desktop versus a scaled reference target near 27.9 px; phone estimate 17.96 versus 16.8 px. Flagged 44/48 px structural separation before the intro as an optical review question, not a demonstrated defect. |
| `/root/type34_type_orchestrator/alignment_dimension_architecture` | Alignment 3: architectural drawing and asymmetric dimensions | Viewed reference and decoded final SVG. Confirmed irregular paired walls, rooms, door arcs, stairs, dimensions, corrected 33/572 rails and attached marks, 22 px narrow-screen extensions, and non-mask guard. Flagged potentially faint phone plan strokes as unverified; did not invent a render result. |
| `/root/type34_type_orchestrator/alignment_intro_balance` | Alignment 4: complete introduction, rag, whole-copy balance | Viewed reference; checked final source and root's saved layout record. Confirmed full intro/common edge/no clamp. Corrected shorthand wrapping claims: three lines through actual width 767, two at 1280; seven lines at fixed 320 with 200% text. Retained the intro-gap concern as conditional on a reliable image. |

## Reference measurements and sizing interpretation

| Reference row | Approximate bright-letter bounds | Visible space after row |
|---|---:|---:|
| `IT ALL` | 172 × 36 px | 34 px |
| `STARTS WITH` | 394 × 37 px | 26 px |
| `ONE` | 400 × 161 px | 30 px |
| `CLEAR VISION` | 407 × 37 px | — |

These are pixel estimates from the supplied reference, not candidate dimensions. The comparable supporting rows and dominant third row support the adopted hierarchy. They do not support arbitrarily enlarging `INVOICE.` to force equal widths.

The bundled font's `sCapHeight` is 745 units per 1000 em; that metadata is different from actual glyph ink. Root's saved 100 px canvas records report supporting capitals with `cap: 76, below: 2` and `PAID` at weight 800 with `cap: 75, below: 0`. The ascent-only calculation `4.4 × 75 / 76 ≈ 4.342` is close to `161 / 37 ≈ 4.351`, but a full-ink comparison including the reported two-pixel supporting overshoot gives approximately 4.23. **4.4× is a better-supported approximation than 4×; it is not proof of an exact ink ratio.**

## Final implementation verified in source

- Supporting and signoff type: 24–40 px, weight 700, line height 1.2. Focal type: 105.6–176 px, weight 800, line height .88, tracking −.035em. Container ceilings remain 18cqw/42cqw.
- `FROM` has an additional `.1em` bottom margin. The complete intro remains `1rem / 1.55`, left aligned with the headline.
- The clipped focal drawing contains architectural features rather than only a repeated grid. Exterior dimensions have unequal endpoints and arrow/tick detail.
- Main mask rails are 33/572, including connected marks; narrow-screen extensions are bounded at 22 px. A non-mask `@supports` fallback hides the guide pseudo-element.
- The orchestrator's final read found all three hero CSS copies byte-identical: **14,285 bytes**, SHA-256 **`d7fb1e15e1ce69d5c642b1bd65e853b6be2a1a0273a3f645ae05e0c16cd8be2e`**. This supersedes reviewer 4's earlier pre-rail-fix hash.

## Root's runtime evidence, not independent tests by these reviewers

The saved record contains nine cases. Its six ordinary light cases show:

| Actual viewport width | Support / focal CSS size | Headline rows | Intro lines |
|---:|---:|---:|---:|
| 320 | 24 / 105.6 px | Four, all unbroken | 3 |
| 390 | 24 / 105.6 px | Four, all unbroken | 3 |
| 560 | 24 / 105.6 px | Four, all unbroken | 3 |
| 561 | 24 / 105.6 px | Four, all unbroken | 3 |
| 767 | 30.7 / 135.08 px | Four, all unbroken | 3 |
| 1280 | 40 / 176 px | Four, all unbroken | 2 |

The case labelled 768 records an actual width of 767. In these cases `scrollWidth` equals `clientWidth`; copy-center offsets are at most 0.01953125 px. Actual copy widths include 233.02734375 px on phones and 388.4375 px at 1280. These are DOM geometry results, not optical ink centering or screenshot evidence.

At fixed width 320 in dark mode with root text set to 32 px, the record shows whole `PAID` at 106.378 px, supporting type at 45.5906 px, whole `INVOICE.` including punctuation, a middle tier wrapping at spaces, and the complete intro across seven lines. The focal/support ratio falls to about 2.33 when both container caps bind. Compared with normal phone focal size 105.6 px, the focal grows only about 0.7%. **This establishes constrained reflow and no document overflow in that recorded case, not uniform 200% headline enlargement or blanket accessibility compliance.**

## Remaining visual questions and unimplemented proposals

1. **Natural line-width silhouette:** the short signoff remains substantially different from the reference. No letter stretching, new font, independent signoff enlargement, or false “ditto” claim is justified.
2. **Ink gaps around the focal row:** equal supporting-row calculations justify the implemented lead spacing, but different-size baseline placement still requires a reliable candidate image to assess the two focal-adjacent gaps.
3. **Intro attachment:** source and root geometry support a roughly 44 px phone / 48 px larger-width separation from signoff linebox to intro text linebox. If a valid image shows detachment, reducing the intro margin by 4–6 px is a reasonable first proposal. It has not been implemented or visually validated here; the reference contains no comparable intro.
4. **Plan visibility:** current interior primary/secondary strokes analytically scale to about .54/.46 px at maximum size and .33/.28 px on phones, at 21%/14% opacity. If a valid capture shows lost detail, evaluate a modest primary SVG stroke increase toward .9–1.0 source units. Do not thicken automatically from source arithmetic alone.

The source is substantially more faithful and the identified source defects were addressed. The remaining uncertainties concern actual rendered appearance, not an undiscovered source parity failure.

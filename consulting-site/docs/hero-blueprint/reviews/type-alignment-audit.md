# Hero blueprint — type and alignment audit

Date: 2026-12-13  
Baseline: v32, `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`  
Orchestrator: `/root/blueprint_type_orchestrator`

## Review method and scope

This is a **source/reference-only audit**. Exactly eight new child reviewers were created for this revision, in four sequential waves of two. No more than two child reviewers were active at once. No prior-turn reviewer is included in this roster. Reviewers performed no browser actions, builds, or source edits, and spawned no additional agents.

The aesthetic reviewers inspected the actual reference image through `view_image`: `/workspace/scratch/ebccf2f20296/upload/image(20261213-120829).png`. The technical parity reviewer also inspected it. The CSS cascade reviewer made a technical source-only assessment without aesthetic claims.

The authorized design scope is the live hero headline, **“From first lead to paid invoice.”**, and the complete following intro. The original portrait, role label, CTA markup and styling, eight other approved titles, and the complete Services page are protected. Recommendations below remain inside the headline/intro scope.

Source abbreviations used below:

- **Native:** `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout`
- **React:** `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react`

The root agent refined the candidate while the reviews ran. Early snapshots used a 36px copy-width allowance; the latest native snapshot uses 16px and shorter focal guides at widths of 360px or less. Intro wrapping was changed from `pretty` to `balance`. Native/React synchronization observations are therefore explicitly time-bounded.

## Actual eight-reviewer roster

| No. | Wave | Actual agent task name | Assigned role | Reference inspected | Result |
|---|---:|---|---|---|---|
| 1 | 1 | `/root/blueprint_type_orchestrator/blueprint_font_desktop` | Desktop font sizing | Yes, `view_image` | Pass; no desktop type blocker |
| 2 | 1 | `/root/blueprint_type_orchestrator/blueprint_font_phone_enlarge` | Phone sizing and text enlargement | Yes, `view_image` | Pass from source; runtime enlargement remains a root check |
| 3 | 2 | `/root/blueprint_type_orchestrator/blueprint_cascade_audit` | CSS cascade inconsistencies | Technical source-only review | Pass; no remaining cascade blocker |
| 4 | 2 | `/root/blueprint_type_orchestrator/blueprint_native_react_parity` | Native/React parity and protected scope | Yes, `view_image` | Pass; later native refinements were synchronized before this report closed |
| 5 | 3 | `/root/blueprint_type_orchestrator/blueprint_headline_gravity` | Headline gravity and centering | Yes, `view_image` | Pass; retain intrinsic centering and shared left edge |
| 6 | 3 | `/root/blueprint_type_orchestrator/blueprint_intro_alignment` | Complete intro alignment and composition | Yes, `view_image` | Pass; no intro design blocker |
| 7 | 4 | `/root/blueprint_type_orchestrator/blueprint_phone_wrapping` | Phone wrapping and guide overhang | Yes, `view_image` | Pass; final React copy completed after the review snapshot |
| 8 | 4 | `/root/blueprint_type_orchestrator/blueprint_breakpoint_560_561` | 560/561 breakpoint continuity | Yes, `view_image` | Pass; no breakpoint or alignment blocker |

## Synthesis

**The current native candidate has no type, alignment, wrapping, or cascade blocker identified by these eight source/reference reviews.** The reviewers consistently support the same composition: one dominant focal word, two smaller framing tiers, an intrinsically centered headline block, and a complete intro sharing its left edge and width.

The recommended normal-size type scale remains unchanged: 48–80px for the focal word, 20–24px for the two supporting tiers, and 16px regular type for the intro. The reviews found no justification for reducing the intro or independently centering the shorter headline tiers. The live text and shrinkable grid tracks should retain their existing wrapping escape routes for enlarged text.

The delivery coordination item raised during the reviews is **resolved**. The root copied the final 16px copy-width allowance, symmetric narrow-phone focal-guide adjustment, and separated forced-colors role-label declaration to React. A final read-only byte comparison by this orchestrator confirmed that native and React public hero CSS are identical at SHA-256 `95f1f8ebcee6be983c577f2699071e46f13e510121e3a99d4e747b4a2aef861a`. The root reports the React reference copy has the same hash. No type/alignment issue remains open in this audit.

## Detailed findings

### 1. Desktop sizing and hierarchy

The desktop hierarchy places the focal word at 80px/800, its framing tiers at 24px/700, and the intro at 16px/400 under the root's reported 1280px layout. The focal word is approximately 3.3 times the kicker size and five times the intro size. That supports the reference image's structure: a single very large word receives the strongest attention while smaller uppercase phrases frame it.

Plus Jakarta Sans is declared as a variable font covering weights 200–800 in native `dist/style.css:1`. The chosen 800 headline weight is therefore within the declared face range. Tight focal tracking, uppercase visual treatment, and the restrained internal glyph grid produce a compact focal shape without changing the exact live headline wording.

The intro retains 1rem, weight 400, and line-height 1.55, providing approximately 24.8px leading at a 16px root size. The reviewer found no reason to shrink it. Evidence: native `dist/hero-editorial.css:5–7`, `:54–57`, `:73–75`, `:86–101`; native `build.mjs:63–66`; React `src/components/Hero.jsx:14–20`.

**Disposition:** keep the current type scale and weight relationship.

### 2. Phone sizing and enlargement

At the parent-reported normal phone sizes, the focal word is 48px, the supporting tiers are 20px, and the intro is 16px. The 2.4:1 focal-to-kicker ratio keeps a clear focal hierarchy while preserving the intro's reading size.

The headline is live text. Both its wrapper and headline use `minmax(0, 1fr)` grid tracks; tiers have `min-width: 0`, a bounded maximum width, and `overflow-wrap: anywhere`. Neither the headline nor the intro has a fixed text height or a line clamp in the hero stylesheet. The intro ending explicitly returns to `white-space: normal`, overriding the older shared stylesheet's unbreakable ending.

At 200% root text enlargement, the rem minimums can become 96px focal, 40px kicker, and 32px intro. A narrow viewport may therefore require additional breaks, including a split in “invoice.” The reviewers recommend preserving that reflow behavior rather than adding `nowrap` or reducing body text. Actual browser zoom can also change the CSS viewport and the preferred `vw` sizes; this audit does not substitute source arithmetic for a browser measurement.

Evidence: native `dist/hero-editorial.css:5–7`, `:44–71`, `:95–108`; native `build.mjs:62–66`; React `src/components/Hero.jsx:12–20`. Native and React entry documents also retain normal viewport metadata without a maximum scale or `user-scalable=no`.

**Disposition:** source passes. The root subsequently supplied the final enlarged-text browser evidence summarized below; the reviewers themselves remain source/reference-only reviewers.

### 3. Cascade consistency and fallback behavior

The hero stylesheet loads last. Its `#main .hero #hero-title` selector and explicit type declarations override the older `.hero h1`, `#hero-title`, and phone font-size rules. The new supporting-tier selectors set their own size, weight, leading, tracking, and color. Old pill/highlight classes are absent from the current headline markup, so their selectors are inert.

The latest native source explicitly resets inherited pseudo-element mask, filter, opacity, background, transform, border, and shadow behavior before drawing the new vertical rules. This closes the potential interference from the former textured headline background. The moved intro uses a descendant selector that matches its new ancestry; older direct-child intro rules no longer match and therefore cannot silently control the paragraph.

The glyph clipping effect is guarded by a feature query. Ordinary accent-colored text remains the fallback. Forced-colors rules restore visible glyph fill, suppress decorative guides, and cover the newly nested intro. Print rules restore black headline fill and remove decorative lines.

Evidence: native `build.mjs:106`, `dist/index.html:13`; `dist/style.css:72–102`, `:133–155`; `dist/editorial.css:129–166`; current `dist/hero-editorial.css:49–108`, `:144–155`.

**Disposition:** no remaining cascade blocker.

### 4. Native/React parity and protected scope

At reviewer 4's synchronized snapshot, native and React hero stylesheets were byte-identical with SHA-256 prefix `196bb40ee80ade4d`. Both used balanced intro wrapping. The eleven additional inspected shared stylesheets were also byte-identical. Both implementations resolve the same twelve-file stylesheet order, ending in `hero-editorial.css`; the React Vite transformation preserves the base stylesheet placement.

The complete native hero in `build.mjs` matched the generated native `dist/index.html` hero byte-for-byte. Native and React contained the same three live headline tiers, complete unchanged intro wording, and shared copy wrapper. React places the hero directly under `main#main`, matching the native ancestry expected by the scoped selectors.

Preservation comparisons found the native homepage with the hero removed byte-identical to v32, and the complete native Services HTML byte-identical to v32. React portrait markup, role-label markup, and the entire CTA block matched `docs/history/version-32/Hero.jsx`. The tracked native diff was limited to `build.mjs`, `dist/index.html`, and `dist/hero-editorial.css`.

A precise scope caveat was sent to the root: an intermediate combined forced-colors selector applied a new `-webkit-text-fill-color` declaration to the protected role label. Although redundant with its existing system color, this was unnecessary source scope. The latest native source splits the role label into its existing properties and applies the fill reset only to headline tiers, closing that caveat.

Evidence: native `build.mjs:58–75`, `dist/index.html:31–48`; React `src/components/Hero.jsx:4–38`, `src/App.jsx:24–28`, `index.html:13–23`, `vite.config.js:14–19`; current native `dist/hero-editorial.css:144–150`.

**Disposition:** protected content checks pass, and the final stylesheet synchronization is resolved by the closing byte comparison.

### 5. Headline gravity and shared alignment

The copy wrapper has `width: max-content` and automatic horizontal margins. This centers the actual headline width rather than a larger generic text container. The latest cap, `calc(100% - 16px)`, allows contraction under enlargement without moving the normal intrinsic composition.

All three headline rows share left alignment and have no independent horizontal transforms, margins, or padding. This follows the reference's aligned framing phrases and large central word. The shorter tiers should remain on that shared left edge; individual tier centering would introduce a different alignment system.

The intro's `width: 0; min-width: 100%; max-width: 100%` combination prevents its text's intrinsic width from widening the headline group. Its own separator also starts at the same left edge. Vertical guides extend equally to either side; horizontal guides likewise have symmetric left and right extensions. The narrow-phone adjustment retains that symmetry.

Evidence: native `dist/hero-editorial.css:44–84`, `:95–108`, `:141–143`; React `src/components/Hero.jsx:12–20`.

**Disposition:** retain intrinsic-width centering and the common left edge; no horizontal correction is justified by source/reference evidence.

### 6. Complete intro composition

The intro redesign applies to the complete paragraph. Compared with v32's separate centered paragraph capped at 29rem, it now belongs to the headline wrapper, follows its width, aligns left, and receives a 64px drafting separator. Its exact meaning and complete wording remain unchanged in both implementations.

The paragraph maintains muted ink, normal tracking, 1rem/400 type, and 1.55 leading. Its top margin is 20px on desktop and 18px at the phone breakpoint, with 10px top padding separating the text from its rule. Balanced wrapping changes line distribution while retaining the shared alignment and full paragraph content.

Evidence: baseline comparison of native `dist/hero-editorial.css`; current `dist/hero-editorial.css:95–108`, `:137`; native `build.mjs:66`; React `src/components/Hero.jsx:20`.

**Disposition:** no further intro design adjustment is supported by this review.

### 7. Phone wrapping and narrow guide allowance

The 16px maximum-width allowance provides 20px more available width than the earlier 36px allowance when enlarged text reaches the cap. Normal copy that remains narrower than either cap retains its intrinsic width and centered position. Whether the enlarged focal word uses exactly two lines is a browser observation for the root, not a result established by this source review.

At widths of 360px or less, the focal guide extends 16px on each side instead of 32px. Because it is an absolutely positioned decoration, this change reduces overhang without constraining text flow. The adjustment is symmetric, preserving the central axis.

The normal phone hierarchy, headline tiers, intro, and separator retain the same left edge. No fixed height or text-clipping rule prevents vertical expansion. Evidence: native `dist/hero-editorial.css:44–71`, `:77–108`, `:141–143`.

**Disposition:** keep the current phone composition and wrapping escapes. The final React stylesheet copy has been completed and confirmed.

### 8. The 560/561 boundary

The focal token remains `clamp(3rem, 12vw, 5rem)` on both sides of the boundary. With a 16px root size, the preferred value changes continuously from 67.20px at exactly 560px to 67.32px at exactly 561px. The 560px media query does not replace that token. Both widths remain below the point where 3.5vw exceeds the kicker's 1.25rem minimum, keeping the kicker at 20px; the intro remains 1rem.

The outer paper and hero width rules do switch at 560px, but those rules are preserved from v32. At both widths, the available copy cap exceeds the intrinsic normal-size headline width, so the cap does not force a new normal-size headline wrap. The central axis and shared left edge remain intact.

The headline's internal spacing makes only small responsive adjustments: row gap 6px to 5px, vertical padding 16px/18px to 12px/16px, and intro margin 20px to 18px. No breakpoint-specific horizontal translation or separate tier alignment is introduced.

Evidence: native `dist/style.css:14–15`; `dist/hero-editorial.css:5–7`, `:44–57`, `:73–75`, `:95–106`, `:131–138`.

**Disposition:** no breakpoint adjustment is recommended.

## Root browser observations, kept separate from reviewer evidence

The root supplied the following results during coordination and saved nine final browser reports in native `docs/hero-blueprint/browser-layout.json`. The recorded method is an authored iframe using actual production HTML/CSS and rendered text Range measurements. None of these results was independently measured by the eight reviewers:

- Normal 320px and 390px views: 48px focal, 20px kicker, 16px intro; approximately 202.27px intrinsically centered copy; intact headline phrases; four balanced intro lines without an orphan; no page overflow; CTA height approximately 47.99px without clipping.
- 1280px and actual 767px views: 80px focal, 24px kicker, 16px intro; two intro lines. The 1280px copy was approximately 337px wide and centered within 0.01px.
- 560px and 561px views: approximately 67.2px and 67.35px focal sizes, smooth transition, and no overflow.
- The final 320px dark-theme view at 200% enlargement uses the 16px allowance and shortened narrow-phone focal guides. The saved report records the focal word on two lines (`invo` / `ice.`), with a 96px focal font, 40px kicker, and 32px intro. The complete text reflows vertically; document `scrollWidth` and `clientWidth` both equal 301, and copy center offset is zero.
- The root reports that all nine final cases have zero horizontal page overflow, the intended font loaded, and copy center offset no greater than 0.01px. The cases cover actual widths 320, 390, 560, 561, 767, and 1280; the dark 1280px case and dark 390px scripts-disabled case also pass.

## Final source snapshot and closure

The final orchestration read, after the root completed synchronization, found:

| File | Bytes | SHA-256 |
|---|---:|---|
| Native `dist/hero-editorial.css` | 8,010 | `95f1f8ebcee6be983c577f2699071e46f13e510121e3a99d4e747b4a2aef861a` |
| React `public/hero-editorial.css` | 8,010 | `95f1f8ebcee6be983c577f2699071e46f13e510121e3a99d4e747b4a2aef861a` |

These two files are byte-identical. The root additionally reports the React reference stylesheet has the same final hash. The temporary mismatch observed by reviewers 5–8 is closed; it is preserved above only as an accurate account of the review snapshots.

All eight required reviews are complete. Preserve the wrapping escape routes, 16px regular intro, intrinsic centering, protected elements, and unchanged Services content. No additional aesthetic modification or reviewer is requested by this audit.

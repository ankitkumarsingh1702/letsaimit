# About scroll collage — reference design findings

## Final scope

Replace only the About `.photo-pair` with an open field of six distinct original coaching photographs. Preserve the approved header, hero, CTA, advisory proof strip, result destinations, About paragraphs, and every other section. Preserve the exact existing captions **Before the game**, **Planning with the team**, and the source link **Coaching with LetsAimIt**. No new heading or central text is needed.

The six photographs are the existing conversation and strategy images plus `collage/team-after-game.webp`, `collage/families-after-game.webp`, `collage/evening-session.webp`, and `collage/training-session.webp`. Keep the exact supplied portrait in its approved hero role. Do not reintroduce the historical generated portrait or mix advisory concept artwork and company marks into this coaching field.

## Evidence and limits

The design lead and all twelve specialists inspected the actual reference screenshot at `/workspace/scratch/6d3c6cdd8a31/superlocal-reference-top.png` and relevant current source in `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/`. The reference is a static Firecrawl capture. Live browser loading failed, so exact visually scrolled choreography was not verified.

The captured composition visibly uses varied circular photo and material discs, loose overlap, an irregular oval volume, and a continuous neutral ground. Its spatial character comes from disc relationships and apparent depth, not a rectangular containing panel or an evenly spaced ring.

Retrieved primary JavaScript at `/workspace/scratch/6d3c6cdd8a31/superlocal-source/3omqlz6-8o838.js` supports scroll-derived `fly`, `settle/field`, `read`, and `close/pass` phases, with narrow-layout and reduced-motion logic. The proposed implementation is an adaptation informed by that source and the still image; it is not a verified replica of the reference animation.

## Composition

Use six distinct photographs with an intentionally varied hierarchy. The conversation image should be the principal anchor; the strategy image should also be large enough to retain Dhiraj's raised arm and the surrounding players. Supporting photos can suggest depth around them. Avoid repeated crops merely to increase the piece count and avoid an empty center that appears to await a missing title.

On desktop, the existing paper is at most 960px wide and the reading column is 600px. A proposed field of roughly 680–740px, where available, can extend modestly beyond the reading column while remaining within the paper. Suggested initial diameters are about 220–260px for anchors and 120–180px for supporting circles. These are adaptation starting values, not measurements of the reference.

Use a separate phone position map: a taller staggered oval, two readable anchors, and supporting photos above, beside, and below. Do not shrink the entire desktop arrangement uniformly. Both compact and settled endpoints must keep every transformed circle inside the page, with overlap away from faces and meaningful gestures.

## Crop guidance

| Photograph | Proposed starting treatment |
| --- | --- |
| Existing conversation | `object-position: 58% 50%`; one of the largest circles; retain both coach and goalkeeper, their interaction, and the clipboard. |
| Existing strategy | Start near `50% 50%`; a large circle; retain raised arm and nearby players. |
| Team after game | Keep a generous group crop; avoid overlap through the upper row of faces. |
| Families after game | Keep enough group context to read as players with families; avoid reducing it to an isolated partial face. |
| Evening session | The adult coach is at the far right. Start near `100% 50%` and verify the circular crop keeps the coach/player relationship visible. |
| Training session | Treat as a wide action/context scene; a tiny peripheral disc would lose its subject. |

These positions are starting values pending rendered verification. The design lead viewed all four new photographs after the specialist reviews. No new identity inference was made from them.

## Surface and typography

Continue the existing paper surface and its subtle shared grain. Use a faint, broad radial wash derived from the existing blue and paper variables, fading fully before the section boundary. Keep the wash stationary. Natural image colors provide sufficient visual variety; additional material discs are unnecessary.

Remove the old white print backing, padding, and heavy shadows. Photo circles may have a fine translucent edge and shallow soft shadow. Avoid thick rings, bright halos, gloss over faces, or a separate panel. Dark appearance uses the existing `--blue: #91bff1`, `--paper`, and `--line` values with unchanged geometry and natural photo color.

Keep Plus Jakarta Sans and the existing metadata role: 14px, weight 400, line-height 1.5, normal tracking. Text stays stationary outside the moving masks. Retain the two original captions' association with their photographs through semantic figure/caption relationships or explicit references in a stable grouped caption. Preserve the source link's underline, 44px interaction height, and visible focus outline outside clipping containers.

## Motion and fallback

Start in normal document flow, without pinning or a motion-only spacer. Use one transformation: a compact, lightly overlapping arrangement on viewport entry; gentle spread as the field approaches the viewport center; then a stable readable state while normal scrolling carries it away. Upward scrolling may reverse that same path. Keep photos facing the viewer, with modest translation and scale differences. No perpetual orbit, face spinning, wheel interception, or separate animated exit is needed.

Use the field's actual visual height. Earlier 130svh desktop and 110svh phone suggestions are ceilings, not required reserved space. Add a sticky interval only if rendered evidence demonstrates a real need.

The complete settled field must be the static baseline before JavaScript and without JavaScript. Check `prefers-reduced-motion` before starting motion and on live preference changes. Reduced motion must stop transform updates, cancel pending animation frames, and show the complete settled composition at its ordinary height. Existing CSS that disables transitions does not stop JavaScript scroll transforms.

Preserve intrinsic image dimensions and the field's reserved visual height to avoid image-loading shifts. Keep photographs noninteractive unless a separate user need arises; only the source link needs keyboard focus. Additional distinct photographs receive accurate concise alternatives; redundant decorative duplicates, if any, receive empty alternatives.

## Twelve actual specialist reviews

Each entry below represents a separately spawned specialist that completed a scoped read-only review.

| # | Agent task | Lens | Principal verdict |
| --- | --- | --- | --- |
| 1 | `reference_geometry` | Geometry | Open irregular oval, varied hierarchy, no panel or uniform ring. Coaching-led field belongs in About. |
| 2 | `reference_sequence` | Scroll sequencing | Simplify source-inferred phases into entry, spread, stable reading, and ordinary exit; explicit JS reduced-motion handling. |
| 3 | `reference_image_selection` | Image selection/context | Six distinct coaching photos in About preserve advisory meaning; avoid portrait duplication and mixed client/sport context. |
| 4 | `reference_cropping` | Crop composition | Give conversation and strategy scenes sufficient size; preserve relationships between people. |
| 5 | `reference_texture` | Texture/surface | Continuous paper grain, faint stationary blue wash, no white print backing. |
| 6 | `reference_palette` | Palette/dark appearance | Keep natural photo color; quiet blue support and fine dark-mode edges. |
| 7 | `reference_typography` | Typography/captions | Preserve exact existing strings; stationary text outside circles; no new central type. |
| 8 | `reference_motion_rhythm` | Motion rhythm | Normal page flow first; spread finishes near viewport center; no automatic tall spacer. |
| 9 | `reference_phone` | Phone composition | Separate taller position map, two readable anchors, contained endpoints at 320–430px. |
| 10 | `reference_desktop` | Desktop composition | Modestly extend beyond reading rail while respecting paper; distinct anchor/support hierarchy. |
| 11 | `reference_accessibility` | Accessibility/reduced motion | Static baseline, semantic captions/alts, live motion-preference handling, no new photo tab stops. |
| 12 | `reference_fidelity` | Reference fidelity | Transfer spatial photographic grammar; clearly distinguish the observed still from proposed motion. |

Canonical agent prefix: `/root/collage_design_lead/`.

## Implementation review priorities

Review entry and settled states side by side on desktop and phone. Confirm that both states read as one open photographic composition, that coaching relationships remain legible, and that no circle clips the page or adjacent text. Check 320, 360, 390, and 430px widths; both appearances; source-link keyboard focus; reduced motion at load and after preference changes; no-JavaScript visibility; and image loading without layout shift.

These are design review findings and implementation acceptance priorities. No source code, browser state, or publication was changed by this design lead or its twelve specialists.

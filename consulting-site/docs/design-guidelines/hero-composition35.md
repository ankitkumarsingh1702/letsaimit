# Full hero architectural composition

> Current amendment: hero-headline36.md supersedes only the headline family and optical type roles below. All other v35 composition rules remain current.

## Scope and authority

This revision starts from public Site v34, commit `5f1bc516a734ddcc256b7f0baf9d8e3948339d0d`. The latest user instruction selects the entire `#main > section.hero.reading`, including the portrait, introductory copy and both actions. It supersedes v34's copy-only scope and its protected advisor badge / CTA styling.

All non-hero content, section titles, service details, claims, contact destinations, navigation and theme behavior remain protected. The native publishing source is `build.mjs` plus authored `dist/hero-editorial.css`. The separate React component is `src/components/Hero.jsx`.

## Composition

The portrait, four headline tiers, complete introduction and action pair share one center axis. The standalone “Independent advisor” badge is removed. The title remains live text, in natural Plus Jakarta Sans letterforms:

- From
- first lead to
- paid
- invoice.

The introduction remains exactly: “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” Actions remain “Let’s talk” → `#contact` and “Services” → `/services/`.

PAID carries the large plan-filled lettering from the architectural reference. Open dimension guides and a restrained graph-paper field connect the tiers. INVOICE uses a larger optical closing role than v34 so its natural word width approaches the focal word; no glyph stretching, replacement font or extreme tracking is used. This adapts the reference to different words and to the user's explicit center alignment, rather than claiming pixel identity.

## Type and layout schema

| Role | Normal size | Weight | Leading |
| --- | --- | --- | --- |
| Setup rows | 24–40px | 700 | 1.15 |
| PAID | 4.4 × setup, 105.6–176px | 800 | 0.88 |
| INVOICE. | 2 × setup, 48–80px | 700 | 1.08 |
| Introduction | 1rem, normally 16px | 400 | 1.55 |
| Actions | 1rem, normally 16px | 600 | 1.5 |

The setup, focal and closing roles have available-container ceilings of 18cqw, 42cqw and 19cqw respectively. These retain complete display words in narrow enlarged-text layouts; they do not guarantee uniform doubling of all display text. The hero alone uses these optical roles. The approved non-hero schema remains 24px desktop / 22px phone main titles, 16px item titles and 14px supporting copy.

The hero is at most 760px wide, with a 528px poster rail. Phone side margins are 24px. Phone guide extensions are limited to22px through the560px breakpoint. The portrait remains64px. The introduction is at most 28rem and the action pair at most 20rem, both centered. Actions have a minimum 48px height, 12px gap, matching 2px corners and visible accent focus outlines. They stack when enlarged text needs the width.

## Provided image and texture

The user's actual 540 × 360 city/handshake image is bundled unchanged at `/assets/hero/city-handshake.png`. Its original copy is in `docs/hero-composition35/reference/city-handshake.png`. The architectural reference is retained alongside it for provenance, not displayed as portfolio branding.

A 2:1 photographic base is centered behind the lower hero. Top-aligned cover crops the source's blank lower area while retaining the skyline and clasp. It spans up to 720px on desktop and reaches the phone's outer edges. That desktop use enlarges the supplied source by up to 1.33×; softness is accepted for a subdued background, not presented as a newly generated high-resolution asset.

The scene parent uses multiply on ivory. Dark mode inverts the grayscale image and uses screen over the existing plum-charcoal canvas. Vertical and side masks dissolve the outer rectangle and keep the area behind reading copy quieter. The stronger lower band retains the clasp. There is no extra white card or background panel.

The existing continuous paper grain and locally bundled Plus Jakarta Sans remain. No Opulence logo, architectural measurement claims, extra consulting promises, emoji or another project's identity are introduced.

## Accessibility and evidence boundaries

The image is decorative, hidden from assistive technology, with empty alt text. The portrait retains Dhiraj's name. All meaningful text stays in the DOM, and all content remains available without scripts. Unsupported masks hide the decorative scene. Forced colors and print remove texture and restore solid text; reduced-motion preferences remove action transitions.

Actual responsive measurements, content preservation checks, native/React parity, review rosters and the publication result are recorded separately under `docs/hero-composition35/`. Do not infer a device test, screenshot, pixel match or successful deployment from this design specification alone.

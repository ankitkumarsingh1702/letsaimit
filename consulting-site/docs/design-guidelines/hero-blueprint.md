> Historical version33 contract. Current typography: `hero-type34.md`.

# Hero headline and introduction: architectural reference

## Scope and precedence

The latest 13 December 2026 instruction narrows the change to the headline and complete introduction within `#main > section.hero.reading`. The user explicitly approved Work experience and the other section titles, and excluded the CTA from this redesign. The baseline is public Site version 32, commit `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`.

Preserve the original portrait, advisor label, complete CTA markup and styling, all eight main titles, every other section, route, claim, asset and behavior. Services remains plain open editorial text on its 760px reading rail. The reference supplies composition and texture; the supplied Hushh guideline supplies relevant palette and font principles without importing that separate product's identity, navigation or footer.

## Exact live copy

The single h1 still reads “From first lead to paid invoice.” Its DOM contains the complete sentence and spaces, presented as three tiers:

1. From first lead
2. to paid
3. invoice.

The complete introduction is unchanged: “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” It now shares the headline's internal left edge and width. CSS uppercase treatment applies only to the three display tiers. The paragraph remains normal sentence case and solid reading ink.

## Reference interpretation

The supplied architectural poster uses small setup lines, one dominant word, open drafting geometry, textured lettering and a paper field. Translate that hierarchy into the consulting portfolio's existing warm ivory and plum/rose theme. Use selectable HTML text with a bounded optical size, not a rasterized headline. A sparse glyph grid recalls the interior architectural detail while retaining a solid accent base.

The full text assembly is centered within the existing hero. Each line and the introduction share one internal left edge. Fine horizontal and vertical rules extend beyond the headline; they remain open and decorative. The local 28px graph grid fades into the continuous page paper and existing grain. No solid background panel, heavy frame, shadow box, numeric measurement label, skyline, reference logo, emoji or new illustration is added.

## Type schema

| Role | CSS token | Normal phone result | Normal desktop result | Weight / leading |
| --- | --- | --- | --- | --- |
| Focal “invoice.” | `clamp(3rem, 12vw, 5rem)` | 48px at 320/390px | 80px at 1280px | 800 / 1.06 |
| Setup tiers | `clamp(1.25rem, 3.5vw, 1.5rem)` | 20px at 320/390px | 24px at 1280px | 700 / 1.3 |
| Complete introduction | `1rem` | 16px | 16px | 400 / 1.55 |
| Existing advisor label | `.875rem` | 14px | 14px | 500 / 1.45, unchanged |
| Existing actions | `.875rem` | 14px | 14px | 600 / 1.5, unchanged |
| All other page roles | Existing scoped styles | Unchanged | Unchanged | Unchanged |

Use the bundled variable Plus Jakarta Sans. The larger focal size is confined to one word because the new reference relies on that size relationship. It does not increase other headings or body type. The two setup tiers have modest positive tracking; the heavy focal word has tighter optical tracking. Both clamps continue smoothly across the existing 560px layout breakpoint.

## Responsive composition

Retain the existing 600px hero rail, maximum 528px poster, desktop top padding of 40px, phone top padding of 24px and 24px phone gutters. The copy wrapper uses intrinsic headline width with automatic horizontal margins and a `calc(100% - 16px)` cap. Its grid tracks can shrink. The paragraph's width follows the headline rather than widening the entire composition.

The headline has a 6px row gap on desktop and 5px on phone. The introduction follows with a 20px desktop / 18px phone margin and 10px padding above its text. A short 64px drafting rule marks that transition. Text wrapping is balanced, with no fixed text height, line clamp, ellipsis or permanent nowrap. At normal phone size, each headline tier remains intact and the paragraph forms four balanced lines. At desktop size, the paragraph forms two lines.

At 200% root text size on 320px, the focal word may break across two lines and the paragraph grows naturally. All words remain available without horizontal overflow. The focal rule extensions shorten symmetrically at 360px and below. The unchanged CTA grid stacks when enlarged labels require more room. Text enlargement was tested by raising the root font from 16px to 32px in the authored review harness; this is not a claim of browser-zoom or physical-device coverage.

## Color, texture and accessibility

The existing editorial canvas and tokens remain authoritative: light paper `#FAF6F0`, main ink `#231E20`, muted ink `#574F53`, accent `#66254F`; dark paper `#241F23`, main ink `#FFF8F5`, muted ink `#D6C9D1`, accent `#F2B6C5`. The fine glyph rules mix 82% accent with paper, and external drafting rules use 30% accent. The small setup tiers and introduction remain untextured.

The focal text has a solid accent fallback when text clipping is unsupported. Forced colors restore system text fill and suppress decorative lines; print restores black headline text. Old inherited pseudo-element masks and filters are explicitly reset. Decorative elements are CSS pseudo-elements with no interaction or accessible text. The original CTA focus, hover and reduced-motion rules are preserved exactly. No animation or JavaScript behavior is added.

## Source and verification

Native source: `build.mjs` and authored `dist/hero-editorial.css`. Only Home HTML is regenerated differently; the complete Services HTML remains byte-identical to v32. The React export mirrors the live markup in `src/components/Hero.jsx` and the exact stylesheet in `public/hero-editorial.css`, with the native output retained under `reference/current-published/`.

Evidence in `docs/hero-blueprint/` separates source/reference reviews from the root's browser measurements. The scoped check compares all body markup outside the two permitted text components, all protected CTA rules, 48 unchanged shared assets/stylesheets, nine service names and 27 open bullets. The full preservation check compares both native/React routes and all 49 shared assets/stylesheets. Screenshot capture timed out; no accepted revised screenshot or pixel-perfect visual sign-off is claimed.

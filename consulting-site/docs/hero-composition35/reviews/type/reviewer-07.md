# Desktop composition / height

Reviewer: `/root/hero35_type_orchestrator/type07_desktop_composition`.

Actually viewed: `image(20261213-134329).png` and `image(20261213-134836).png`.

**Verdict: source/geometry pass, with a desktop fold caveat.**

- Native `build.mjs:58–76` and React `src/components/Hero.jsx:4–40` preserve portrait → headline → introduction → action pair, with the photograph layered underneath. Native `dist/hero-editorial.css` and React `public/hero-editorial.css` are byte-identical.
- CSS `:3–27` sets a 760px hero **width**, 528px poster width, centered 64px portrait, and content-driven height. CSS `:37–90,101–125` preserves desktop 40px setup, 176px PAID, 80px INVOICE, 16px introduction/actions, and 48px targets. The 19cqw safeguard does not reduce desktop INVOICE.
- Flow is compact: 22px portrait/poster separation, 24px introduction margin, 18px action margin. The 116px lower padding (`:13`) accommodates the photographic base rather than an empty fixed-height container. CSS `:138–148` centers the 720×360 scene with a soft intersecting mask.
- Reference adaptation is coherent: dominant textured word, architectural guides, centered hierarchy, lower skyline/handshake. Masking deliberately attenuates the supplied photograph’s upper skyline beneath the copy; its final optical strength remains unverified here.
- Root’s `docs/hero-composition35/browser-layout.json`, case `/-1280-light-100-on`, records client width 1261px, hero height 758.69px, hero bottom 895.94px, CTA bottom 779.94px, and center offsets under 0.02px. The complete actions therefore exceed a 768px viewport at this header position.

Limits: no browser/screenshot inspection or optical approval; initial geometry is not approval. Hero-owned selectors preserve nonhero styling scope; no production edits.

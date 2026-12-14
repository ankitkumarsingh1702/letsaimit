# Reviewer 06 — portrait proximity and unified hero

Canonical name: `/root/hero35_type_orchestrator/type06_portrait_proximity`.

Both references actually viewed: `image(20261213-134329).png` (blueprint hierarchy and fine guides) and `image(20261213-134836).png` (city/handshake photographic base). Also viewed the bundled profile JPEG.

**Source findings — pass.** Native `build.mjs:59` and React `src/components/Hero.jsx:6` retain the same real portrait asset, meaningful `alt="Dhiraj Mishra"`, and square dimensions; neither hero contains an advisor badge. Asset hashes match. The photograph’s 3:4 source is cropped, not distorted, by `object-fit:cover` and `object-position:50% 12%`.

Native `dist/hero-editorial.css:19` specifies 64px square and 22px bottom margin; `:154` supplies 16px on phones. Title padding at `:41`/`:156` produces approximately 38px/28px portrait-to-first-line-box clearance. The higher-specificity rules override legacy portrait spacing. React `public/hero-editorial.css` is byte-identical; both load after preserved styles.

Centered portrait, poster (`:25`), introduction (`:107`), actions (`:112`), and scene (`:139`) share one axis. ROOT’s recorded `docs/hero-composition35/browser-layout.json` confirms center offsets ≤0.02px, 63.98px portrait dimensions, and 27.99px/37.99px clearances across its home cases.

**Recommendation.** Keep these values and all other sections. The title guide envelope (`:55`) extends 18px upward, approaching the portrait boundary on phones; do not tighten spacing further without visual inspection. Existing masks soften the photographic base behind the actions.

**Limits.** No personal browser test or production edits. ROOT’s evidence is desktop Chrome iframe geometry; its screenshot capture failed, so guide-pixel collision and overall visual acceptance remain unverified.

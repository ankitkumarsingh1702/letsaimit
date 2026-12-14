# Reviewer 08 — phone composition and root scaling

Canonical: `/root/hero35_type_orchestrator/type08_phone_scaling`.

Actually viewed both supplied references: `upload/image(20261213-134329).png` (architectural hierarchy/guides) and `upload/image(20261213-134836).png` (city/handshake base).

**Source anchors:** native `build.mjs:58`; React `src/components/Hero.jsx:4`; native `dist/hero-editorial.css` and React `public/hero-editorial.css`, especially lines 87, 101, 114, 152 and 167.

**Passed:** Both CSS files are byte-identical. Headline, full introduction, CTA words/destinations and supplied photograph are retained; photograph SHA-256 matches the upload in both implementations. “Independent advisor” removal is explicitly authorized, confirmed by the parent. Native build and generated homepage are byte-identical to v34 outside the replaced hero region.

ROOT’s final `docs/hero-composition35/browser-layout.json` records zero overflow across 12 cases. At 320/390px, normal headlines retain four rows; at 32px root, “first lead to” wraps while “PAID” and “INVOICE.” remain whole. Portrait/headline/intro/actions stay centered. Intro and CTA text reach 32px; CTA targets stack, growing from approximately 48px to 70.49px tall without text overflow.

Current ≤560px guides use 22px exterior offsets. Combined with ROOT’s measured headline bounds, their inferred edges remain approximately 10px inside the content viewport. Historical `enlarged-before-rail-fix.json` records the earlier 6px overflow at 390px/root32; final evidence supersedes it.

**Unresolved/limits:** No phone defect identified within this evidence. I performed source/hash review, not browser testing. ROOT’s evidence is desktop Chrome iframe simulation, without accepted screenshots; physical devices, other engines and fallback fonts remain unverified. Container caps intentionally limit display-type growth.


# Headline center and guide alignment

Reviewer: `/root/hero35_type_orchestrator/type03_center_guides`.

Actually viewed both references: `image(20261213-134329).png` and `image(20261213-134836).png`.

**Facts:** The architectural reference uses open, asymmetric dimension strokes; the photograph centers the clasped hands beneath a skyline. No current page render was inspected.

`build.mjs:58–75` and `Hero.jsx:4–38` provide equivalent four-tier markup. `dist/hero-editorial.css` and React `public/hero-editorial.css` are byte-identical. Their `:19,25,36–46,98–112,135–137` establish one mathematical center: 64px portrait with auto margins; centered 33rem poster; intrinsic-width, auto-margin title; centered introductory copy/actions; photograph at 50% with −50% translation. Every title span inherits centered text. At a 16px root, 33rem is 528px.

`CSS:54–58,70–88` removes the old enclosing treatment and applies open masked rails. The mask’s bounds are symmetric, but its internal strokes are intentionally asymmetric; bridge/signoff rules have centers shifted only +3px/+2px. These decorations do not move text. `:4–6,77–85` preserves the 4.4×/2× hierarchy, subject to container caps, and retains Plus Jakarta Sans/palette.

**Suggestion:** No source alignment correction is required. Check decorative clearance at 361–560px with enlarged text: `:40,55,149` allow a maximum-width title plus 38px rails to reach 6px beyond each viewport edge; this is a theoretical envelope, not observed overflow. The ≤360px overrides (`:163–166`) reduce that envelope. If reproduced, extend the reduced rail inset through 560px rather than shifting the headline.

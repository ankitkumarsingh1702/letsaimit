# Reviewer 07 — scene layering / accessibility

Canonical name: `/root/hero35_texture_orchestrator/texture07_accessibility`

Viewed first: `image(20261213-134329).png` and `image(20261213-134836).png`.

**Verdict: PASS for source review; no blocker found.**

Verified native `build.mjs:58–75`, `dist/hero-editorial.css`, and matching React `src/components/Hero.jsx`. CSS is 14,803 bytes, SHA-256 `202425ebc0a045f0f9424f862091d32da8a20a8a29d84d41305bf57138bf908b`.

- Scene is absolutely positioned at z-index 0; poster and portrait are positioned at z-index 1. Scene has `pointer-events:none`, inherited by its image, with no override or focusable descendants. All hero decorative pseudo-elements also disable pointer events. CTA anchors remain inside the higher poster layer; decoration cannot intercept them under these rules.
- Both implementations use `aria-hidden="true"` on the scene and `alt=""` on its image. Portrait retains `alt="Dhiraj Mishra"`.
- The section references its live H1: “From first lead to paid invoice.” Introduction, “Let’s talk,” and “Services” remain real text; CTA destinations match. Neither semantic content nor link names depend on imagery.
- Text clipping is support-gated. Without clipping support, “paid” inherits solid accent color; failed texture loading retains its solid background color. Unsupported masks hide the scene.
- Forced colors hides decoration and restores CanvasText, ButtonText, and Highlight focus. Print hides decoration and restores black heading text/fill. Reduced motion disables CTA transitions; base CSS also suppresses animations/transitions. Scene itself is static.

**Limits:** Existing 12-case geometry JSON documents desktop Chrome iframe simulation, not physical devices. No accepted local screenshot, live hit-testing, keyboard, screen-reader, forced-color, or print execution was performed here.

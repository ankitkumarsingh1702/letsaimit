# Reviewer 03 — mask, crop and clasp

Canonical reviewer: `/root/hero35_texture_orchestrator/texture03_mask_crop`.

Viewed both supplied files: `image(20261213-134329).png` and `image(20261213-134836).png`.

**Recommendation: accept the crop geometry; retain a visual-acceptance hold on mask strength. No confirmed clasp or tower clipping warrants a crop change.**

Evidence: `.sites-checkout/dist/hero-editorial.css:138–151` specifies a 2:1 scene, 720px maximum, top-aligned cover, intersected vertical/side masks, and .58 light/.48 dark opacity. `build.mjs:75` embeds the 540×360 source. The bundled image is byte-identical to the supplied handshake image. Final CSS is 14,803 bytes, SHA-256 `202425ebc0a045f0f9424f862091d32da8a20a8a29d84d41305bf57138bf908b`.

The crop retains source y=0–270 and all x=0–540; discarded y=270–360 is blank lower space. Both the tallest tower and whole clasp remain geometrically inside. Full vertical mask strength covers source y=197.1–253.8; the lowest fingertips (~y260) enter the final taper. The tower tip (~y10) receives under 1% effective image opacity: likely aesthetic disappearance, not clipping. Side fades occupy x=0–75.6 and 464.4–540, dissolving outer arms/rectangle while leaving the central clasp untouched horizontally.

`docs/hero-composition35/browser-layout.json` records centered scenes, loaded images and equal client/scroll widths in all 12 cases, including 320px and 390px enlarged-text simulations; desktop scene is 720×360. Its final paint hash matches current CSS.

**Limit:** the evidence explicitly reports failed screenshot capture. Inspect actual light/dark phone and desktop rendering before approving tower visibility or edge quality; raise early mask opacity only if the skyline needs stronger recognition.

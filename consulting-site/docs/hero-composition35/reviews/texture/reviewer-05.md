# Reviewer 05 — Source fidelity / file size

Canonical name: `/root/hero35_texture_orchestrator/texture05_source_fidelity`.

Actually viewed both uploads with `view_image`: `image(20261213-134329).png` (branded blueprint, 736×920, 814,323 bytes) and `image(20261213-134836).png` (handshake).

**Verdict: PASS source fidelity; display quality remains resolution-limited and unverified optically.**

The original handshake, native `.sites-checkout/dist/assets/hero/city-handshake.png`, and React `public/assets/hero/city-handshake.png` are byte-identical RGB PNGs: **540×360, 107,405 bytes (104.9 KiB)**. Shared SHA-256: `6fde6b87dbe330656d8cda1dc4dd88e69ead1f4542745fbfbf12d0a0febe0b5c`.

Both production `hero-editorial.css` files are **14,803 bytes**, SHA-256 `202425ebc0a045f0f9424f862091d32da8a20a8a29d84d41305bf57138bf908b`.

Native `dist/index.html` and React `src/components/Hero.jsx` declare the handshake’s 540×360 intrinsic dimensions. CSS `.hero-scene` caps a 2:1 stage at 720px; its image uses `object-fit: cover`, top alignment, grayscale, gradient masks, .58 opacity/multiply in light mode, and inversion/.48 opacity/screen in dark mode. Maximum width enlarges the original **1.333×**; interpolation adds no photographic detail. This is not new high-resolution generation. Cropping and blending are presentation effects; source bytes remain intact.

No reference-brand/logo use found: production text contains no OPULENCE/RICH LOOK/reference-image path, and the branded reference’s complete file hash occurs nowhere in native `dist` or React `public/src`.

Active portrait `assets/dhiraj-profile-476b6bb5.jpg` is unchanged against native HEAD and identical in React/current-published: **768×1024, 128,213 bytes**, SHA-256 `476b6bb5adf86ac54f1a67319ba27e6905b0b8f4e2b5c3d9f26ee6f6c070ccf0`.

No accepted local rendered screenshot exists; this review grants no optical approval.

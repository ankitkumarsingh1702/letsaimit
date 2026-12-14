# Logo audit B — v37 source

Audit date: 13 December 2026. Read-only review of native source at `eedbd0e8779efe553a7c19d206c592139b028858`. Production files were not changed. No browser or device rendering was tested by this reviewer.

## Result

No company/product identity error was found in Gotransverse, KT, Wipro, Bristlecone, Rackspace, or LinkedIn. Four brand sets were checked by exact byte comparison with freshly downloaded official assets. Preserve these authentic marks. Review actual rendering for wide-wordmark legibility and LinkedIn's dark appearance; these are presentation concerns, not mistaken company identity.

| Brand | Actual current asset | Primary evidence and comparison | Recommendation |
|---|---|---|---|
| Gotransverse | `gotransverse.svg`, `gotransverse-dark.svg` | Both are **byte-identical** to the official navy/white header/footer SVGs. GT symbol above GOTRANSVERSE, native 111×65 ratio. | Keep. Its stacked wordmark needs enough height; avoid treating it like a very wide wordmark. |
| KT | `kt-standard.png`, `kt-dark.png` | Both are **byte-identical** to PNG members of the official KT CI download. Standard mark is black with red flag; dark alternative is official white mono. Standard 429×350. | Keep. Correct KT corporate identity, no product-icon substitution. |
| Wipro | `wipro.svg` | **Byte-identical** to the official current navigation SVG. Multicolored dot/wordmark composition, viewBox 393.35×157.54. | Keep. Career dates need no change merely because the current corporate identity is used. |
| Bristlecone | `bristlecone.png` | **Byte-identical** to current official website header asset. Transparent navy/red wordmark, 1693×191. Current official home page still references `/bristlecone-logo.png`. | Keep identity. Very wide mark: generic 140px maximum gives approximately 15.8px intrinsic height; smaller cqi limits can reduce it further. Check legibility at actual card widths. |
| Rackspace | `rackspace.png` | Viewed local raster: black italic `rackspace` over right-aligned `technology`. Corporate identity matches Rackspace's primary media-kit description and official investor material. Existing provenance traces bytes to the company's own GlobeNewswire release attachment. Official media-kit and IR HTML returned 403 to the download client, so fresh exact primary-file byte equivalence was **not established**. | No identity replacement justified. 640×197 opaque white PNG. Ink meets the asset's top/left edge but no glyph was visibly missing. `mix-blend-mode:multiply` is currently used. Inspect white-patch suppression and legibility on actual light/dark artwork; CSS `object-fit:contain` preserves the shape. |
| LinkedIn | `linkedin.svg` | Current SVG is blue square `in` symbol with white letters, 64×64, blue `#0a66c2`; current footer links it to Dhiraj's LinkedIn profile. Official brand page confirms `[in]` is the social/profile-link mark. Shape is correct; no official SVG byte-match was asserted. | Keep identity. Existing footer dark CSS `grayscale(1) invert(1)` turns blue into gray, rather than a provided official color variant. If changing appearance, use official `InBug-White.png` for dark or retain the original blue instead of arbitrary recoloring. |

## Exact authoritative asset URLs

- Gotransverse navy: https://gotransverse.com/hubfs/gotranserve_2025/images/logo-blue.svg
- Gotransverse white: https://gotransverse.com/hubfs/gotranserve_2025/images/logo-white.svg
- Wipro: https://www.wipro.com/content/dam/wipro/social-icons/wipro_new_logo.svg
- Bristlecone: https://www.bristlecone.com/bristlecone-logo.png
- KT official CI archive: https://corp.kt.com/data/pr/cibi/ci/wordmark/KT_CI.zip
  - Standard member ends `01_KT Wordmark (Standard)_01.png`.
  - White member ends `05_KT Wordmark (1 Color)_White.png`.
- LinkedIn official approved `[in]` icon archive: https://content.linkedin.com/content/dam/me/business/en-us/amp/xbu/linkedin-revised-brand-guidelines/logos/in-logo.zip
  - Successfully downloaded; members include `in-logo/InBug-White.png`, `in-logo/InBug-Black.png`, and `in-logo/LI-In-Bug.png`.
  - No production asset replacement was made.

## Primary source pages

- https://gotransverse.com/
- https://www.wipro.com/
- https://www.bristlecone.com/
- https://corp.kt.com/eng/html/intro/design/ci.html
- https://www.rackspace.com/en-in/newsroom/media-kit
- https://ir.rackspace.com/
- Rackspace primary investor PDF showing corporate mark: https://ir.rackspace.com/static-files/bb4c257b-e6e1-48b8-9680-c9649222841d#page=16
- https://brand.linkedin.com/in-logo
- https://brand.linkedin.com/downloads

## Exact verified local SHA-256 values

| File | SHA-256 |
|---|---|
| `gotransverse.svg` | `5e59e36326e17c0014cb18baebff166cf133b79e68bba1ac97376d90d4b82361` |
| `gotransverse-dark.svg` | `8828b06e4295a7c70e1c286470a5f6cc83c6d2e9a7a98140bb907497697ed8d0` |
| `wipro.svg` | `d4fc0dbea083610e2cb180fd56f33847ebea80fd0906eb545236f24895dee391` |
| `bristlecone.png` | `636d39072551961b2ce3cfbedd099f337c85960a7f6cd256863168225f233de7` |
| `kt-standard.png` | `98061b5c773e3b116de14e4b1f5cd073a7387f3d0e2ce2f18d07a1f8c3f054b7` |
| `kt-dark.png` | `f0e738eea199ec1378136368105e9f0581112212744c6dd7d66792d05ddf0fc4` |

## Source inspection limits

Current career source `experience-gallery-data.js` specifies these actual companies. Current renderer intentionally uses the normal logo over the art (dark variants are not automatically selected for these cards). `experience-gallery.css` dark mode dims the whole artwork to brightness .88 and saturation .9; it does not prove the underlying artwork becomes dark. Therefore this report flags rendering checks without claiming invisible marks or recommending blanket white-logo substitutions. Current provenance was found in the separate React export's `docs/brand-assets/provenance.json`, not the native checkout. Root owns all mutations, responsive verification, and publishing.

## Follow-up: unchanged white LinkedIn asset and Intuit reversed search

Extracted unchanged official archive member `in-logo/InBug-White.png` to `/workspace/scratch/ebccf2f20296/logo-assets38/linkedin-white.png`. Original raster: 840×779, 10,621 bytes. SHA-256: `ed22a5ab46c171e3449708ff34923de7298da00ac204c7f85444db05bf888791`.

Targeted Intuit checks covered current official homepage, press-room logo page, investor homepage, brand portal and official-domain search. No accessible current standalone white/reversed SVG was located. The current press-kit mark `/render/content/dam/intuit/ic/en_us/logos/intuit-standalone-superblue-tally-logo-icom.svg` is lowercase, 266×84, `#236CFF`.

The actual official homepage footer references `https://quickbooks.intuit.com/oidam/intuit/ic/en_us/logos/gwp-footer/intuit-rebrand-logo-dark.svg`. That URL was fetched rather than guessed. Despite its filename, its bytes contain **blue `#236CFF`, older uppercase geometry, 260×53**. It must not be paired as a dark-theme variant of the current lowercase wordmark. No recoloring or production edits were performed. Keeping the current unchanged blue asset on an appropriate light surface avoids mixing identities.

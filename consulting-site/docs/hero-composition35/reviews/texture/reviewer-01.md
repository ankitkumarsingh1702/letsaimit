# Light compositing review

Agent: `/root/hero35_texture_orchestrator/texture01_light_contrast`.

Actually viewed: `upload/image(20261213-134329).png` and `upload/image(20261213-134836).png` using `view_image`.

Source: native `.sites-checkout/dist`; SHA-256:

- `hero-editorial.css`: `08f994208b04ae75f9cee96ff4ee4219b9a0cbaece1fdcd752073123a6abdc26`
- `editorial.css`: `88c7801d37c9e47a69c32a56ba8b16f38e12e578e54176a77ba5ff10dfa3dafd`
- `style.css`: `7e7bee3981fcf48a4cb66cb816010138ca34149409d261b1af474f934cd2cc00`

**Finding:** SVG group opacities `.16/.10` composite to `.244`; ivory `#faf6f0` over plum `#66254f` produces RGB `(138.112,87.996,118.284)`. Independently calculated contrast is **5.2135549218** against plain ivory and **4.9124503601** against maximum black grain (`.042×.65=.0273`). Ink `#231e20` gives 15.26204/14.38059; primary CTA `#fffaf8/#66254f` gives 10.44111.

The grain-only result is not a complete background minimum. Two `.08` plum grid strokes combine to `.1536`; with grain, the conservative textured-focus bound becomes **3.75832**, before radial attenuation. Recorded seven light geometry cases place the photograph below PAID; draft-outline bands skip its rectangle.

For a 4.5 reserve, per-grid-layer maximum is `.0263243`: `.02/.025/.03` yield 4.59602/4.51995/4.44507. Optional hero-only light-theme `.hero-poster::before { opacity:.30 }` yields **4.54550** while preserving the shared token and dark treatment.

**Limit:** source mathematics plus existing simulated geometry, not optical approval. Maximum strokes/grain need not coincide. No accepted local screenshot exists; the conservative bound does not establish a rendered failure.

**Proposed revision, not applied:** ROOT selected pseudo-element opacity `.20` for both themes. Independent light calculation: grid group `(1−.92²)×.20=.03072`; apply black grain first, then plum grid. Background becomes `(238.838104,233.070029376,228.70335744)`. Against the maximum `.244` lightened glyph, contrast is **4.6658184314**, exceeding 4.5 by **0.1658184314**. This confirms light numerical margin only; dark review is separate.

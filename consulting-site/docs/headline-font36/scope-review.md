# Headline font v36 — bounded scope review

Reviewer: `/root/headline_scope_review36`

Baseline: native public v35, `e6ad91d6f5174e3b8840c37d4110069020423617`.

## Finding

**The inspected candidate respects the headline-only change. No source-scope blocker found.** I viewed both new user images, read the native diff and React preload implementation, and performed read-only byte comparisons. No production files were edited and no behavior tests or browser sessions were run by this reviewer.

The native Home body is byte-identical to v35. Native Services HTML is byte-identical to v35. The only native HTML addition is the Home font preload. Portrait, introduction, CTA words/destinations, city/handshake markup and all other page content therefore remain intact.

The CSS diff adds Archivo's local `@font-face` and changes H1 family, real font widths, weight, optical sizes and fitting ceilings. Setup uses 700/100% width, PAID 900/62%, and INVOICE. 700/110%. `font-synthesis:none` is inherited throughout the H1; no transform-based glyph squeezing is introduced. Existing guide, palette and plan-texture definitions are retained. The stylesheet from `.hero-description` through its end is byte-identical to v35, covering introduction, actions, scene, phone spacing and accessibility fallbacks.

Native/React hero CSS is identical: SHA256 `18d093129ed9e0594d9e8a51321e87023b53c5fadf9c1cb093b03c67b0dd7135`. Native/React WOFF2 files are identical at 88,620 bytes, SHA256 `8bf863d922e609c511b34742beee66b08e5adc00d5b0ecb001051fa8ffe9e270`. The OFL text is bundled alongside the font. I checked the declared axis ranges and matching bytes; I did not independently decode the WOFF2 axes.

## Loading and export

Native `build.mjs` conditionally preloads Archivo only on Home. React `index.html` supplies `<!--HERO_FONT_PRELOAD-->`; `src/entry-server.jsx` resolves it only for Home and preserves existing image-preload handling. The font family is applied only to `#hero-title`, while introduction/actions retain Plus Jakarta Sans.

**Concrete packaging item:** `dist/__headline36.html` was present as an untracked review harness during inspection. Remove it before supported publication and production-snapshot/export packaging. Keep a documentation copy if needed.

The existing v34/full-hero scope validator is not the correct final gate for this narrower revision. ROOT is updating it to compare the full body against v35 and protect all non-headline CSS. Refresh native production references and font/style manifest hashes before running the existing parity check.

## Responsive evidence and remaining visual check

I read ROOT's `/workspace/shared/headline36-browser-layout.json`: ten cases report Archivo loaded, zero horizontal overflow, complete PAID/INVOICE., and headline center error at most 0.01953125 CSS px. Normal text retains four tiers; enlarged text wraps the bridge into “first” / “lead to”. The requested 768 case actually measured 767px. These are ROOT's Chrome simulations, not tests rerun by this reviewer.

Local capture timed out. Actual public captures must still confirm the new cap-height/width relationship, the tight `.76` focal line height and drafting-guide clearance. DOM line boxes alone cannot establish glyph-to-guide optical clearance. No local pixel approval, exact-font identification, physical-device or Safari coverage is claimed.

## Published v36 follow-up — same reviewer

I actually viewed both new public captures:

- `/workspace/shared/dhiraj-hero-v36-light.jpg`
- `/workspace/shared/dhiraj-hero-v36-dark.jpg`

**No blocking optical defect found in these desktop stills.** The tall, heavy, condensed PAID letterforms are visibly closer to the supplied architectural reference. Their tops and bottoms are intact. The tight `.76` leading does not visibly clip the capitals or cause them to collide with the bridge, closing line or outer drafting guides. In-letter plan lines remain a deliberate texture, distinct from the external guide envelope.

The portrait, four title tiers, complete two-line introduction and paired CTAs retain a clear shared center. INVOICE. remains complete with its period attached. Both themes preserve a readable introduction and button labels; the photographic base remains subordinate and connected beneath the controls. No exact-font or pixel-identity claim is made.

The earlier packaging item is resolved: I independently confirmed `dist/__headline36.html` is absent. I read the new passing `docs/scoped-revision-check.json`: its baseline is now v35 and it records full-body preservation, protected non-headline CSS, Home-only font preload, unchanged Services HTML and 49 unchanged original assets/styles. Those validator results were produced by ROOT, not rerun here.

Both actual JPEG files are **1348×926 pixels**; ROOT reports the browser viewport as1363×936. Optical findings cover these two desktop images only. They do not add phone screenshots, physical-device or Safari coverage, and do not increase the reviewer count.

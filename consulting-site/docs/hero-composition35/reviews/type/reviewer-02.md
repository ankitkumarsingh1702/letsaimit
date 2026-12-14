# Lens 02 — Natural glyph proportions

Canonical reviewer: `/root/hero35_type_orchestrator/type02_natural_proportions`

Actually viewed with `view_image`: `upload/image(20261213-134329).png` and `upload/image(20261213-134836).png`.

**Facts.** The blueprint reference uses a dominant, broad “ONE,” with setup and closing lines at similar cap heights. The handshake/city reference contains no typography. Native `dhiraj-portfolio/.sites-checkout/build.mjs:62` and React `react-work/dhiraj-portfolio-react/src/components/Hero.jsx:12` implement the same four-line wording. Native `dist/hero-editorial.css:4` and React `public/hero-editorial.css:4` set PAID to 4.4× setup and INVOICE. to 2×; the CSS files are byte-identical. Their focus/signoff rules at lines 77 and 82 use font size, weight and tracking, preserving natural letterforms. Both `style.css:1` declarations load local Plus Jakarta Sans; hero colors use editorial tokens.

**Judgment.** This usefully transfers the reference’s dominant middle word and architectural framing. Enlarging the longer closing word plausibly restores a broad base without distorting glyphs. Centering produces a more symmetrical composition than the reference’s common left edge.

**Specific risk.** INVOICE. is twice the setup size, whereas CLEAR VISION is approximately setup height in the reference. It can become a second visual anchor and reduce PAID’s dominance; the period also affects optical centering.

**Recommendation.** Retain natural proportions. Check the rendered PAID-to-INVOICE hierarchy and punctuation balance before adjusting size or tracking; judge optical mass rather than exact line widths.

**Limits.** Source/reference review only: no current browser rendering or viewport measurements. Different wording and an unidentified reference font preclude pixel-identity claims. Historical v34 measurements were inspected but are not current validation.

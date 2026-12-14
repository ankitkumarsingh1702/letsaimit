# Hero headline font amendment

## Authority and scope

The latest user explicitly replaces the Plus Jakarta Sans requirement for the complete “From first lead to paid invoice.” headline. All other v35 design is approved. The change is confined to #hero-title typography, one local font and a Home-only preload. No body markup or runtime behavior changes.

Baseline: public Site v35, source e6ad91d6f5174e3b8840c37d4110069020423617. The full hero composition, portrait, introduction, actions, guides, paper/grain, colors and supplied city/handshake image remain governed by hero-composition35.md.

## Reference translation

Both current user images were inspected. The reference combines a heavy condensed focal word with wider supporting lines. An actual equal-cap-height comparison of Anton and Archivo was rendered. Archivo at weight900/width62 was selected for the focal role, with the same family's wider700 supports. The exact original reference font cannot be verified from the raster image; this is a close visual match, not a confirmed font identification.

The whole H1 uses Archivo. Body, introduction, navigation, buttons and non-hero sections retain Plus Jakarta Sans. No scaleX, synthetic bold, image-based text, changed wording or additional site-wide type family is introduced.

| Role | Font size before fitting ceiling | Weight | Real font width axis | Line-height |
| --- | --- | --- | --- | --- |
| From / first lead to | 24–40px | 700 | 100 | 1.15 |
| PAID | 5.6× setup, 134.4–224px | 900 | 62 | .76 |
| INVOICE. | 1.8× setup, 43.2–72px | 700 | 110 | 1.08 |

Container ceilings are18cqw/54cqw/18cqw. Font pixels differ from PJS because cap height and natural width differ. The desktop focal word remains about380px wide while its cap height and stroke mass grow. No hero/portrait/intro/action/photo spacing rule was changed. All headline tiers remain center-aligned. At enlarged text sizes, the middle phrase can wrap and display roles are capped to fit; this does not claim uniform doubling.

## Font assets

Archivo comes from the official google/fonts repository. The bundled WOFF2 retains original outlines and both variable axes (weight100–900, width62–125), subset to Latin and punctuation used by this English headline. The SIL OFL is bundled. See font-provenance.json for source/hash details. The font is preloaded only on Home and requires no third-party font request at runtime.

## Validation

Actual Chrome viewport measurements cover10 cases, including widths320/360/390/767/1280, light/dark, enlarged root text and JavaScript-off. All recorded cases loaded the font, retained PAID and INVOICE. as complete words, and had zero horizontal overflow. The768 fixture produced actual767 and is recorded accurately. The local screenshot API timed out. Actual public v36 light/dark screenshots were subsequently captured and inspected with a1363×936 reported browser viewport and1348×926 saved JPEG pixels: complete glyphs, clear guide spacing, centered tiers and readable introduction/actions. See docs/headline-font36/ for the original screenshots and public DOM observations. No physical-device or Safari test is claimed.

Native and React body markup must remain equivalent on both routes, and identical to the v35 body baseline. Services HTML and all pre-existing assets except hero-editorial.css must remain exact. Protected non-heading declarations inside that stylesheet must remain exact as well.

# Artwork module API

Read brief.md and your composition note first. The brief's 8-unit grid, radius 4/8, 2.4/1.6 strokes and 6-unit depth override any earlier numerical conflicts in a composition note.

Write one ES module at the exact assigned art path. Export `default function draw(h) { return ...; }`. It must return SVG child markup only. Root owns the outer SVG, background, paper grain, global defs, logo and notch. No imports or exports beyond the default function. No text, images, fonts, HTML, event handlers, external links, foreignObject, white fill or custom filter. No rotation. All hard geometry in the allowed art region; 6-unit depth also counts toward bounds. Drawing must stay left of x308 below y226.

`h.p` contains `{ ink, accent, face, light, depth, start, end }` hex colors for your company. Use these colors instead of unrelated fills. `light` is a saturated tinted face, never white. `ink` is a deep company-tone outline. A frame can be dark with light interior detail.

Helpers (return SVG strings):

```js
h.path(d, {color=h.p.ink, width=2.4, opacity=1, dash=''} = {})
h.rect(x,y,width,height,fill=h.p.face,radius=4,stroke=h.p.ink,strokeWidth=2.4)
h.circle(cx,cy,r,fill=h.p.face,stroke=h.p.ink,strokeWidth=2.4)
h.box(x,y,width,height,inside='',fill=h.p.face)
h.port(cx,cy,fill=h.p.accent) // 6-unit sharp square, centered
h.tick(x,y,size=16,color=h.p.ink)
```

`box` draws one 6-unit lower/right extrusion, a crisp front with radius8, and then the supplied inner content. It applies a small contact shadow only to the extruded body. Ensure the whole box including extrusion stays safe. Drawing order: connecting routes first, then the mechanisms, then semantic glyphs. Use 2.4-unit routes/exterior and 1.6-unit internal dividers. Vary object form (cylinder, routing module, switch, lattice, clamp) instead of repeatedly adding blank rectangles. Direct SVG paths are encouraged for purposeful shapes. `h.shadow` is an SVG filter URL if a custom non-box solid shape needs the same small contact shadow. Do not apply shadows to connectors or detail marks.

No numeric values inside the art: the surrounding real text carries verified achievements. No fake document text bars. Your geometry should clearly suggest the actual type of work through forms and connections. In your final response describe the motif and report exact foreground bounds.

# G22 — SVG rendering and asset reliability

**PASS (source and generated-markup inspection).** All eleven artworks are self-contained static SVGs with `400 × 320` viewBoxes and matching CSS `5:4` media sizing. Generated markup totals 58,666 bytes and contains 55 unique definition IDs with no duplicates. It contains no text nodes, font dependencies, external image requests, scripts or animation elements. Gradients, grid and grain reference local definitions. Grain is bounded to the artwork; shallow shadows use explicit, limited filter regions. Company marks are separate local assets with dimensions, lazy loading and asynchronous decoding. Only small arrow/plus transitions run on interaction; reduced-motion removes those transitions.

**Limit:** Three-octave turbulence and repeated shadows require raster work; real-device GPU cost and Safari rendering were not profiled. No source change is warranted from this inspection.

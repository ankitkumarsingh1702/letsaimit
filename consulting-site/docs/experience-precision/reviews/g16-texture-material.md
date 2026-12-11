# G16 — Texture and material

**PASS — source audit.** `editorial.css` supplies warm paper `#FAF6F0` and dark `#241F23`; the section adds softly masked rose, orchid and honey reflections without a rectangular backing. Gallery items and articles explicitly remove backgrounds, borders and shadows, leaving the text on that shared surface.

Each SVG has a role-specific tinted gradient, a restrained 32-unit drafting grid at 6% opacity and seeded grain at 4.5%. Palette faces are colored rather than white. Geometry uses 2.4-unit exterior strokes, 1.6-unit internal detail and consistent six-unit extrusion; the contact shadow is shallow (`dx=1`, `dy=2`, blur `1`, opacity `.12`).

The required dark media filter remains intact. No material changes recommended. This audit verifies implementation; final screenshot reviews establish perceived texture and edge quality.

# Reference 08 — Plum contrast

## Observed reference

Inspected `docs/services/references/ambient-light-reference.png`. Its diffuse green field sits behind a sharply bounded light panel; the reading text remains dark and independent of the glow. The useful relationship is localized atmosphere beneath a stable reading surface. Its green palette, low-contrast placeholder and ratings are not transferable content.

## Current source

`dist/editorial.css` defines paper `#FAF6F0` / `#241F23`, accent `#66254F` / `#F2B6C5`, and muted reading ink `#574F53` / `#D6C9D1`. Services confines its 20% tone field and .025-opacity hatch to decorative artwork pseudo-elements. Results uses plum for 16px figures while labels and explanations remain 14px muted ink.

Calculated solid-token contrast: light plum on light paper **10.04:1**, dark accent on dark paper **9.48:1**; supporting ink on its paper **7.36:1** light and **10.14:1** dark. These are source-color calculations, not rendered measurements of blended surfaces.

## Route recommendation

Reuse these tokens on `/services/`. Keep prose opaque and outside decorative glow layers; retain warm raised paper for diagrams. Concentrate plum on headings, selected diagram states and actual links. Results and restored engagement descriptions should appear directly on the continuous paper canvas, without tinted text blocks or new green accents. Opening essential details does not justify increasing their font size or reducing their contrast.

No runtime changes or browser verification performed.

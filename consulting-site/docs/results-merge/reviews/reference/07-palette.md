# 07 Palette

Observed: directly viewed `ambient-light-reference.png`; its broad, localized halo separates foreground content while the surrounding canvas stays continuous. The guideline and shipped theme tokens agree.

Proposed: inherit paper `#FAF6F0`; use warm sheets `#FFFAF4`, plum `#66254F` for metric emphasis and focus, ink `#231E20` for company names, and muted `#574F53` for 14px explanations. Give compact edge details confident coral `#ED805C`, gold `#F7C66A`, and lavender `#80629F`; retain dark text on pale highlights. Avoid using bright accent colors for small text. Keep color subordinate to explicit company labels and qualifiers. Dark mode uses paper `#241F23`, card `#2E272D`, accent `#F2B6C5`, coral `#F7A584`, violet `#BAA0D3`; gold persists. No section-wide white patch.

Evidence: `ambient-light-reference.png`, `supplied-hushh-guideline.txt`, `dist/editorial.css`, `build.mjs`, `01-structure.md`.

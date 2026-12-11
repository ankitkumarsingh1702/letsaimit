# 11 Light / dark

Observed: directly viewed `ambient-light-reference.png`; its halo is localized behind crisp content, with continuous surrounding canvas. Existing CSS already defines complete warm light/dark pairs.

Proposed: inherit paper `#FAF6F0/#241F23`, sheet `#FFFAF4/#2E272D`, ink `#231E20/#FFF8F5`, muted `#574F53/#D6C9D1`, and emphasis `#66254F/#F2B6C5`. Use the existing variables and `data-theme` authority; stored choices must continue to override the initial OS preference. Confine coral, gold and lavender to decorative edges or low-opacity halos. Keep 14px qualifiers opaque and readable; 16px metrics should use accent ink. Reduce halo intensity in dark mode, preserving grain and borders. Keep the section transparent, with no white patch or raster treatment.

Evidence: `ambient-light-reference.png`, `supplied-hushh-guideline.txt`, `dist/editorial.css`, `build.mjs`, `01-structure.md`.


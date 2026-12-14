# 13 — Canvas texture

**Clean · severity: none.** Both routes load the same stylesheet sequence and retain the `.paper` wrapper (`dist/index.html:13,15`; `dist/services/index.html:13,15`). `dist/editorial.css:7,53,114–125` applies continuous paper to body and wrapper: #FAF6F0 light / #241F23 dark. Existing grain from `dist/style.css:5` remains restrained at .042 opacity, grayscale/multiply; dark uses .035/screen. Header and footer remain transparent (`dist/editorial.css:196,262`). `dist/pages.css` adds no section panels or texture; its sole background declaration styles the engagement CTA.

**Print distinction:** white paper/black text is intentional (`dist/editorial.css:330–334`); `dist/style.css:18` hides paper grain and rails. This is not a screen palette regression.

**Limitation:** source-only audit of the requested files; no rendering or browser checks repeated. No implementation changes.

# G06 — Scope preservation

**PASS.** Against baseline v19 (`032b7116`), the generated HTML before and after `#experience` is byte-identical; its opening markup and shared heading are also unchanged. This independently confirms `scope-check.json`.

`build.mjs`, `content.js`, `dist/app.js`, `dist/style.css`, `dist/editorial.css`, and `dist/experience-editorial.css` are byte-identical. Every changed gallery CSS selector remains scoped to `#experience`.

Production changes are confined to experience records, rendering, artwork modules, the generated experience gallery, and the new Cisco logo asset. The only additional changed file is the relevant experience design-guideline document.

The removed About section remains absent, and no built-at marker reappears. Unrelated sections, content, interaction code, and shared styles are preserved. No scope correction required.

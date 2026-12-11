# Font cascade diagnostic

The mismatch comes from role assignment in `dist/style.css`: `.leak-list summary` explicitly uses `--sub:1.125rem` (18px at a 16px root); `.leak-list p` uses `--body:1rem` (16px). Rules at lines 25 and 32 repeat the summary assignment. The later `editorial.css` changes palette aliases only; it cannot produce the approved 16px/14px scale. Existing `h2` uses `--heading`; global `h3` uses `--sub`.

Load a dedicated revenue stylesheet last. Define `#leaks { --leak-title-size:1rem; --leak-body-size:.875rem; }`, then explicitly assign these semantic tokens to the revenue item titles/summaries and body copy, using selectors rooted at `#leaks`. If titles become `h3`, target those scoped titles explicitly. Preserve the existing Plus Jakarta Sans family and shared section-heading role. Do not change root tokens or global heading rules: those also control work experience and other sections.

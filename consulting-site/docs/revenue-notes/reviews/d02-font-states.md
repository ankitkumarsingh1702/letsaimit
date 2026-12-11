# Font states diagnostic

`style.css` inherits Plus Jakarta Sans from `body`, but mixes roles in `#leaks`: `.leak-list summary` and global `h3` use `--sub` (18px); paragraphs use `--body` (16px); generic summaries/metadata use `--meta` (14px). The ≤560px rules change spacing and heading size, not `--sub`, so mobile retains the mismatch. Expanding `<details>` reveals sibling paragraphs at 16px; they do not inherit the summary’s 18px. Global paragraph line-height applies independently.

Scope two content tokens to `#leaks`: `1rem` for card titles and `.875rem` for descriptions, labels, disclosure controls, and expanded details. Explicitly bind `h3`, `summary`, and `p` roles; parent inheritance cannot override existing declarations. Inherit the font family, using spacing/weight for hierarchy instead of adding 18px.

`experience-gallery.css` demonstrates scoped 16/14 tokens and inherited expanded-detail typography. Work Experience stays comparison-only and byte-preserved. No source files were changed.

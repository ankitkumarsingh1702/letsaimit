# G07 — Two-size typography: PASS

The native gallery stylesheet assigns company titles `1rem` (16px) and all other card text `.875rem` (14px). Periods, summaries, launch labels, disclosures and expanded details use the copy token; detail paragraphs and `h4` explicitly inherit it, preventing a hidden heading/body-size escape. No media or container rule changes these sizes. Inherited fonts resolve to the site's Plus Jakarta Sans body family.

Recorded browser checks confirm exactly `[14,16]` across 320–1440px widths, both themes, and all eleven expanded details at 390px. With the root doubled, sizes become `[28,32]`, demonstrating rem scaling while card text stays contained.

Shared section headings remain their independent 22px mobile/24px desktop role; they are outside the card typography restriction. Browser evidence records sizes, not loaded-font identity; Plus Jakarta Sans is established by the CSS inheritance chain.

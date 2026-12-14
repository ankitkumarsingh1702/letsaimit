# Design review 13 — semantic structure

**Checks performed.** Read BRIEF.md, CANDIDATE.md, baseline/services.md and the anchor-generating code in baseline/services.js; actually viewed the supplied reference image. Its centered reading block and flat pastel emphasis support this candidate. Its quotation marks and chart connectors do not require additional document headings.

**Recommendation.** Keep the existing `h1#services-title`, and retain three `article` elements whose `aria-labelledby` references `service-strategy-title`, `service-systems-title` and `service-transformation-title`. Each category remains a native `h2`. Place that heading and the first native `p` as siblings inside an ordinary opening-row `div`; apply `display:inline` to both, reset their margins, and give both the shared `.75rem` font size and 1.75 line height. This preserves the heading outline while allowing the label to read continuously with its paragraph. Never nest the `h2` inside a `p`, which would produce invalid markup and browser repair.

Retain each existing `service-*-detail` ID on the container holding all three paragraphs, including the opening row. Keep the final two paragraphs as block siblings. Render service names as emphasized text inside their paragraphs, without adding `h3` headings. Give the optional centered-dot span `aria-hidden="true"`; decorative rules should have no announced text. No extra ARIA heading roles or descriptive relationships are needed.

**Unresolved risk.** Browser rendering and assistive-technology reading order were not tested; confirm the first inline paragraph remains naturally separated when navigating by paragraphs.

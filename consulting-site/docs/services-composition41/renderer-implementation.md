# Native renderer implementation

Changed only the native `services.js`; the CSS owner separately handles presentation. All three public exports and existing section/title IDs remain intact. Every article now begins with its category heading, followed by the exact contracted composition: two upper notes, opening quote and two leaders, three complete paragraphs, closing quote and one leader, and one lower-right note.

The nine original service titles and canonical paragraphs are rendered directly from unchanged input data. Honey, orchid, and blush are assigned to the first, second, and third service respectively within every category. No paragraph breaks, no-wrap spans, fixed text heights, or content transformations were introduced. Duplicate annotations and graphics are hidden from assistive technology; the complete prose remains accessible.

Nine original 220 × 64 SVG drawings depict segment branching, three pricing models, a partner network, opportunity approval, quote approval and revision, invoice reconciliation, record migration with a quality check, entity merging, and bidirectional system connections with a data branch. Broad pastel shapes supply reference-like visual weight. Strokes are 1.25px with non-scaling paths; each schematic ends on a quiet baseline. There are no SVG words, numbers, data axes, or fabricated results.

The SVG styling hooks agreed with the CSS owner are `.service-schematic-fill`, `.service-schematic-line`, and `.service-schematic-baseline`. Fill paths use `var(--service-tone)`, scoped through each figure's `data-service-tone`; strokes inherit `currentColor` unless CSS refines them. All six connector SVGs use the exact contracted viewBox, path coordinates, classes, and reserved graphic-row placement.

No content, React, CSS, build, browser, or git operations were performed by this renderer owner.

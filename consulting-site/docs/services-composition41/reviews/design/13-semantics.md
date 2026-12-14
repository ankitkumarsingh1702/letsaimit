# Semantics and reading order

Viewed the uploaded reference: annotations orbit a central passage; that spatial arrangement should not determine reading order.

For each Strategy, Systems, Transformation `article[aria-labelledby]`, use source order: category `h2`, then `.service-prose` containing its three canonical paragraphs, then three `figure` annotations in matching service order. Preserve `service-{strategy,systems,transformation}-title` on headings and corresponding `-detail` IDs on prose wrappers: six unique anchors. CSS can place annotations upper-left, upper-right and lower-right on desktop; mobile retains the same intelligible source order.

Keep exact service names as visible inline labels. Give each schematic a short caption describing its actual workflow; text labels must identify relationships without color. Avoid repeating paragraph content in captions or accessible names. When captions fully convey a schematic, apply `aria-hidden="true" focusable="false"` to its SVG; always hide decorative connector SVGs. Use ordinary paragraphs, avoiding `<blockquote>`, `<q>`, quotation glyphs, chart roles, invented statistics, and unnecessary `tabindex`.

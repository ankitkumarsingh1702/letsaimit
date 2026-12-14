# Services CSS implementation

Replaced only native `dist/services-editorial.css`. I read the three Services contract documents, the portfolio editorial consistency skill, shared typography/theme styles, and inspected the supplied reference image. Its centered text and selective flat highlights informed the implementation; chart connectors and quotation ornaments were not transferred.

The stylesheet preserves the 760px section rail, page gutters, shared main-title rules and 24px title gap. It gives categories, names and prose one `.75rem` Plus Jakarta Sans scale with 1.75 leading, opaque ink and zero tracking. The opening heading and first paragraph remain inline; later paragraphs use 12px spacing and category groups 28px. Prose measures `min(100%, 62ch, 30rem)`. Honey, orchid and blush tokens provide square, wrapping name highlights. Old grids, underlines, dividers and category padding are removed; wrappers remain transparent.

Forced-colors and print rules retain readable text. `git diff --check` passed for the owned stylesheet. Browser geometry, responsive screenshots and React synchronization remain with the root integration pass; I did not run builds, browser checks or commits.

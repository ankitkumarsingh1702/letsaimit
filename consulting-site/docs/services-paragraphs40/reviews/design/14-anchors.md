# Anchor preservation and reading without JavaScript

I read BRIEF.md, CANDIDATE.md, the historical services.md, and both the saved and native services.js. I also viewed the reference image: its central prose and pastel word highlights support continuous reading; its diagrams and oversized quotation marks do not justify interactions in this section.

The native renderer currently gives each article an accessible name through aria-labelledby and retains two fragment targets per category. Preserve all six exact IDs: service-strategy-title, service-strategy-detail, service-systems-title, service-systems-detail, service-transformation-title, and service-transformation-detail. Also retain services and services-title. Keep each title ID on its semantic h2 and its detail ID on a real content container beginning with that category’s prose. Styling the h2 inline must not nest it inside a paragraph or remove its heading semantics. Apply any scroll offset to these actual targets so a fixed header does not obscure the arrival position.

Render all nine paragraphs directly in the prerendered HTML, in Strategy, Systems, Transformation order. No details/summary, toggles, aria-expanded controls, hidden attributes, line clamps, or JavaScript-dependent content insertion should be introduced. Highlights must remain plain text markup.

Before release, inspect generated HTML for unique fragment IDs and nine complete paragraphs, then open every fragment with JavaScript disabled. I have not performed those browser or build checks; generated-output coverage remains unresolved.

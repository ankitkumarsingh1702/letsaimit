# 14 — Font sizing

Observed: The layers reference creates hierarchy through spacing and shallow depth. Actual styles load Plus Jakarta Sans, but h3 inherits 18px, body copy 16px, and Personio metric dt inherits 24px. The shared Results h2 already resolves to 24px desktop/22px phone, weight 500.

Proposed: Preserve that h2 rule. Add scoped #proof rules for company h3 and metric values at 16px/600; labels, summaries, qualifiers, paragraphs and list items at 14px. Override case-metrics dt explicitly or replace its class. Keep metrics tabular, adjacent to qualifiers, and remove nowrap. Preserve visible result anchors and Personio article/h3 anchors. Use Hushh ink/accent tokens over inherited texture; avoid a white enclosure.

Sources: directly viewed layers-reference.png; supplied-hushh-guideline.txt §§1–3; build.mjs; content.js; dist/style.css; dist/section-headings.css; dist/editorial.css.

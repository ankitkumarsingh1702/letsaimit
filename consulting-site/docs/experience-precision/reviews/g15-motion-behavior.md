# G15 — Motion and state behavior

Motion passes source review: gallery transitions are limited to 180ms, 1.5px arrow movement and 45° plus rotation. Reduced-motion removes both transitions; global rules also disable smooth fragment scrolling. Artwork has no keyframes, SVG animation, timers, or animation loop. Eleven native disclosures start closed; CSS derives the plus state from `[open]`. The fragment-link helper has a concrete purpose: revealing destinations inside closed disclosures.

Minor robustness issue: summaries hardcode `aria-expanded="false"`, requiring JavaScript synchronization. Without JavaScript this explicit state can remain stale after native expansion. Prefer native expanded semantics by omitting that attribute and excluding gallery summaries from redundant synchronization. No other gallery JavaScript is unnecessary. Source inspection only; no browser validation performed.

# Guideline 10 — Proof and engagement font sizing

**Clean within reviewed source; severity: none.**

Section headings use `--heading` and weight 500 (`section-headings.css:3`; `style.css:2,15`): 1.5rem desktop and 1.375rem at ≤560px, equivalent to 24/22px with the default 16px root.

Results company titles, Results/Personio metrics, and engagement item headings use 1rem/600 (`results-editorial.css:25,43`; `pages.css:53`). These scoped declarations beat generic heading/metric rules. No oversized numerical treatment appears.

Copy, engagement metadata, introductions, navigation, and CTA controls use .875rem, equivalent to 14px (`results-editorial.css:58,68,76,82`; `section-headings.css:2,33`; `pages.css:19,54,60`). Responsive overrides preserve these roles. Rem sizing follows the root preference.

**Limitation:** Bounded source-only review of the named stylesheets and required base tokens. DOM matches, complete stylesheet ordering, and computed values were not independently verified; existing browser checks were not repeated.

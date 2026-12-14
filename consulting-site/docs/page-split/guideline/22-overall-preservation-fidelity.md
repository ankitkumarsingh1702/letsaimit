# 22 — Overall preservation and fidelity

**Clean; no new preservation blocker found.**

`build.mjs` and emitted HTML retain Home’s hero → selected-work strip → Work experience → revenue leaks → recommendations → contact, and Services → Results → Personio → How I work. Shared content modules, title highlights and existing palette variables are reused.

**Baseline evidence:** Seven foundational stylesheets plus the portrait, font and workflow illustration match v29 hashes. Targeted diffs in the three changed stylesheets cover semantic headings, mobile diagram flow, compact Results/Personio spacing and visible details, consistent with the page contract. `pages.css` adds route/chrome layout using inherited tokens.

**Limit:** This source-only pass verifies structure and specific baseline identities; it does not independently establish full copy equivalence or rendered fidelity. Root browser verification is separate.

# 24 — Reference fidelity

Reviewed the actual Mia portfolio and document-interface references, latest native renderers, route composition, shared headings, and generated page styles. This is source and reference-image review only; no browser verification.

## Unresolved findings

- `docs/design-guidelines/results.md` still specifies one combined Results/Personio section, expandable details, disclosure controls, and a 600px rail. Current approved routing renders separate `#proof` and `#personio` sections, permanently visible narratives, and a 760px rail. Update the guideline so future work does not restore superseded behavior.
- `docs/design-guidelines/services.md` still presents 72px/40px desktop and 48px/32px mobile outer spacing as the current contract. `dist/pages.css` correctly supplies the new route spacing, including the Services page’s 44px desktop and 28px mobile start. Document the route override and the page-level h1/category h2/capability h3 hierarchy; the existing wording describes the former homepage h2/h3/h4 hierarchy.

No further source-level fidelity defect identified. The centered reading composition, continuous warm paper, restrained layered diagram material, visible Home/Services navigation, 24px/22px section headings, 16px item headings and 14px supporting copy preserve the requested direction. Essential Services, Results, Personio and engagement content is present without disclosure controls. Existing diagram artwork remains intact.

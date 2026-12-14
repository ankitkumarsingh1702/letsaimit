# 02 — Stagger/alignment

I viewed the supplied reference image and read the complete hussh guideline. The reference’s defining rhythm is two aligned outer columns with both center cards lowered; random offsets would lose that structure.

Replace the current four-card `.result-companies` grouping and separate Personio presentation with six sibling cards in row-major order: Salesforce, DocuSign, Pebl, Intuit, Personio, Personio. At ≥1024px, use `grid-template-columns:repeat(3,minmax(0,1fr))`, `gap:40px 28px`, and `align-items:start`. Apply `transform:translateY(56px)` only to `:nth-child(3n+2)` and reserve `padding-bottom:56px` on the grid. Keep outer-card top edges aligned.

Below 1024px, clear transforms and reserved padding; use two columns, then one below 640px. Keep card height intrinsic and `min-width:0`. Center each tack against its own frame; anchor number and brand tile within that frame. Dashed connectors remain behind cards. Preserve the specified typography and approved palette.

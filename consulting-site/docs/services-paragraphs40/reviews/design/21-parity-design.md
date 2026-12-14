# Native and React design parity

**Checks.** Read the brief, candidate and historical Services specification; opened the reference image. Inspected native `services.js`, React `src/gallery/services.js`, `Services.jsx`, React service data and the native build entry. The two renderers are byte-identical. React delegates its inner markup to `servicesContents`; native prerendering uses `servicesSection`, which wraps that same function.

**Observation.** The reference obtains cohesion from centered prose, selective rectangular pastel highlights and continuous paper. Both implementations can reproduce these features through one rendering contract; an independent JSX redesign would create unnecessary drift.

**Proposal.** Keep `Services.jsx` unchanged. Update the shared renderer shape to three articles containing nine paragraphs. Place the first paragraph beside an inline category heading inside a neutral block, preserving valid heading semantics without nesting headings in paragraphs. Retain category title/detail IDs, the existing h1 helper, escaping and page-heading behavior. Apply identical scoped CSS to both distributions: 12px centered copy, constrained measure and wrapping highlights around service titles.

Store each approved paragraph body on its existing service record, separate from its highlightable title. Treat native service data as canonical and generate the React data copy during synchronization; do not add another prose array inside either renderer.

**Unresolved risk.** Build outputs and CSS copies can diverge despite source parity. Compare rendered Services markup and narrow-screen wrapping after implementation; this review performed no browser tests.

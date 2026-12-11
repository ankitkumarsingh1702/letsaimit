# Reference 01 — Geometry and composition

Analyst: `/root/services_lead_1_document/geometry_01`  
Source inspected directly: `upload/image(20261211-090631).png`  
Scope: read-only analysis for `#services` and the header. Existing page geometry and capability wording were not provided to this analyst.

## Observed in the image

- The 1200 × 1345 image holds one centered composition. The document spans approximately x=153–1047; its horizontal center is x=600. The floating prompt spans approximately x=280–920 and shares that same center. Center gravity comes from aligned object centers, not centered text.
- The full object group spans about y=270–1086. Its 816px height leaves nearly equal empty margins above and below. The background therefore reads as a surrounding atmosphere rather than another content layer.
- The document has a raised file tab on its upper left, approximately 368px wide and 68px tall. A concave shoulder joins this raised portion to the lower toolbar roof. This is one coherent outline, not a small rounded card pasted above another card.
- Below the tab is a toolbar about 88px high, followed by a thin full-width rule. The document body begins beneath that rule. This produces three distinct zones through geometry before typography does any work.
- The large document corners are roughly 28px radii. The floating prompt has softer corners around 36px. Both remain restrained relative to their widths.
- The document body has about 36px horizontal inset. Its heading and paragraph share the same left edge. The content does not spread to the shell edges.
- The floating prompt is about 72% of the document width. It overlaps the lower document edge by roughly 80px, or about 38% of its own 211px height. That overlap makes the prompt clearly foregrounded while most of the document remains readable.
- The prompt's two left controls and one right control create a stable bottom row. The dark send circle anchors the right side without moving the overall object group away from center.
- There is only one main foreground overlap. The image does not depend on many competing floating cards, diagonal rotations, or a large icon field.

## Proposed implementation

### One centered Services composition

Keep the site's existing content width and align the header's inner container to that same width. Give `#services` one clear heading containing the meaning of the current Services title and introduction. Retain the existing 24px desktop and 22px phone size. The heading may be centered; each service's detailed content should remain left aligned for scanning. Do not introduce a second eyebrow that merely repeats “Services.”

Arrange Strategy, Systems, and Transformation as three equal peers on desktop. Their outer bounds, visual-stage heights, title baselines, and content padding should align. The three cards should read as one centered group, with balanced section margins, rather than three unrelated visual experiments. Use a warm ivory section canvas, with subtly distinct warm or tinted card surfaces instead of copying the reference's pure-white document.

### Borrow the structural relationships

Each service can use a shallow top visual stage with a purposeful artifact, an attached category label or clean internal divider, then the unchanged approved service details. Avoid literal file tabs or editor chrome unless they explain that service. The useful reference relationship is “one artifact + one supporting layer,” not “document application.”

Use a shared card radius around 20–24px and an inner visual-object radius around 10–14px as starting proportions. Keep approximately 20–24px card padding and a consistent 20–24px inter-card gap at a normal desktop container width. These are proposed starting values, not measured properties of the existing site. Match the site's established spacing if it differs.

Give each category a similarly sized visual stage, approximately 140–160px tall on desktop, with its meaningful diagram centered inside it. A single 8–12px overlap or small raised layer inside the stage can echo the source's depth. Keep overlays clear of service text, capability lists, and controls.

Suggested artifact families, subject to the actual approved capabilities: Strategy can show choices converging on a clear priority; Systems can show a few named components joined by explicit connections; Transformation can show a staged progression with one visibly current stage. Geometry should explain an idea specific to each category. Do not reuse the same generic window three times, add decorative plus signs, or fabricate capability claims.

### Phone adaptation and header

At narrow widths, stack the three categories in their existing semantic order and preserve equal side margins. Keep each visual stage within the card instead of letting a floating element extend into the next service. Recompose diagrams for the available width rather than shrinking labels below 14px. Titles stay 16px, supporting text and controls 14px, all in Plus Jakarta Sans.

The header should use the same centered alignment and quiet edge treatment. Keep its actual navigation and existing behavior. A warm translucent surface, thin lower rule, and compact spacing can relate it to the Services treatment without reproducing document-tool icons or creating a second focal object.

## Geometry acceptance checks

- Header inner edges and Services group edges agree.
- The single merged heading retains 24px/22px sizing.
- All three services have comparable visual weight and aligned content starts.
- Meaningful visual content stays within its stage at 320px width.
- Warm surfaces, one restrained depth relationship per visual, and consistent radii carry the reference influence.
- No app code, capability wording, browser state, or external content was changed during this review.

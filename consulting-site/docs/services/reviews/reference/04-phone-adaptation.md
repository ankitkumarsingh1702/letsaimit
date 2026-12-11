# Reference 04: Phone adaptation

Analyst: `/root/services_lead_1_document/phone_04`

## Observed in the supplied image

- The source is one static portrait composition, approximately 1200 × 1345. It does not demonstrate a responsive layout, a phone viewport, scrolling, or interaction behavior.
- The document sheet and the narrower foreground prompt share the image's center axis. Their text is left aligned. Center gravity comes from the objects' placement and balanced outer space.
- The foreground prompt overlaps only the lower part of the sheet. The main paragraph sits above most of that overlap, so the image preserves a distinct reading region and a distinct action region.
- The two principal objects have generous rounded corners. A fine bright edge, broad soft shadow, and pale tinted foreground surface make the front object legible without a heavy border.
- The toolbar is a wide horizontal row, and the body uses long lines. Neither could be scaled directly to a 320px screen while preserving readable text.
- The plus and arrow belong to the pictured editor. The image provides no basis for making them Services controls.

## Proposed implementation for Services and the header

### Recompose the objects; keep the type scale

Use one centered Services heading at 24px on desktop and 22px on phones. Keep Strategy, Systems, and Transformation titles at 16px. Use Plus Jakarta Sans and 14px for every description, capability, diagram annotation, header navigation label, and control. Use weight, spacing, and tone for hierarchy; never shrink annotations to preserve a desktop diagram.

On desktop, give the three service categories equal visual weight inside the existing centered content container. On a phone, present them as one vertical sequence in the existing category order. Keep every approved capability available in the normal flow. A horizontal carousel would hide categories and weaken the overview.

### Concrete 320–430px geometry

| Element | Proposed phone treatment |
| --- | --- |
| Page gutters | 16px on each side; this leaves 288px at a 320px viewport and 398px at 430px. |
| Card padding | 16px; the narrowest text/diagram content width is then 256px. |
| Card separation | 20–24px, sufficient to separate the three services without oversized blank sections. |
| Section heading | 22px, balanced wrapping, approximately 1.3 line height; 24px space before the card group. |
| Titles and body | 16px titles with about 1.35 line height; 14px copy with about 1.55 line height. |
| Visual stage | A reserved region around 160–190px high where the specific diagram needs it; content-driven height if text wraps. No fixed height for the entire service card. |
| Layer overlap | Limit the foreground layer to roughly 8–12px of overlap within that reserved visual stage. Never overlap the title, capability copy, or controls. |
| Targets | Existing actionable controls retain at least a 44 × 44px target while their labels stay 14px. |

Allow the layout to leave three columns before any card can no longer contain its 14px diagram labels comfortably. At phone widths, explicitly use one column rather than relying on accidental wrapping. The exact desktop breakpoint should follow the existing container and verified content.

### Precise diagrams that survive narrow widths

- **Strategy:** use short stacked priority rows or a compact decision sheet. A selected row can carry a restrained plum highlight. Labels must come from approved capability language; avoid invented scores or impact numbers.
- **Systems:** use a short vertical connected sequence on phones. Three nodes are easier to read at 14px than a squeezed horizontal network. Keep connectors behind or between labels.
- **Transformation:** use a vertical milestone sequence with a single visible progress relationship. Use approved phase or capability terms, without inventing delivery promises.

Each stage should communicate one service-specific relationship. If a diagram needs two adjacent nodes, allow each label to wrap naturally. At 256px inner width, do not force long labels onto a single line. If annotations repeat the readable capability copy below, the diagram can be decorative; otherwise provide an equivalent accessible text description.

### Material and header adaptation

Translate the pictured white sheet to Hushh warm ivory: `#FAF6F0` canvas and `#FFFAF4` elevated surfaces, with `#231E20` main ink and `#574F53` supporting ink. Use restrained plum, orchid, or honey accents instead of reproducing the image's green everywhere. A very fine texture belongs behind the visual objects, away from the 14px text plane. Preserve contrast without relying on translucent glass for reading.

Keep the header aligned to the same 16px phone gutters. Retain its approved navigation and brand; if its existing mobile menu is needed, use it rather than shrinking links or adding a second row of tiny controls. Navigation and controls remain 14px with adequate touch space. Do not copy the reference's editor toolbar into the site header.

## Review checks for the implementation owner

- At 320, 375, 390, and 430px, all three categories and approved capability text remain readable without horizontal scrolling or clipping.
- The center axis belongs to the card group; service text remains left aligned.
- No visual annotation drops below 14px, no title exceeds 16px, and the only Services heading uses 22px on phones.
- Layer overlap stays inside the visual stage. Texture, shadows, and highlights never obscure text.
- Existing controls are usable without hover; reduced-motion and forced-colors modes preserve the content relationships.

This is a proposed adaptation based on the supplied static image and design guideline. No portfolio code, live layout, or responsive behavior was inspected or changed.

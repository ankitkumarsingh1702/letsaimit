# Reader 19 — Disclosure and keyboard

**Observed:** Current screenshot places three identical “View details” controls below detached column descriptions. Keyboard behavior is unobservable in a static image. The document reference makes active controls distinct within a legible reading surface.

**Proposed:** Keep genuine h3 headings outside native details. Give each summary a contextual accessible name (“View details for Strategy”), a 44px target, and an unclipped 3px plum focus outline. Preserve native Enter/Space operation and disclosure state; add no nested button or redundant ARIA state. Reserve header space for the positioned summary; reflow it into normal document order at narrow widths or enlarged type. Expand content across the row without moving focus. Verify visual placement remains understandable against DOM order, especially after descriptions and diagram labels.

**Directly viewed:**
- `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-113653).png`
- `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout/docs/services/references/document-reference.png`

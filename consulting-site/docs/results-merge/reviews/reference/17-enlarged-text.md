# 17 — Enlarged text

Observed (source-only): The document reference keeps emphasis beside wrapping prose. Existing result headings forbid wrapping; Personio retains two columns on phones. Those rules threaten 200% text reflow. Native summaries already have a 48px minimum height.

Proposed: Keep the shared 24/22px h2; use scalable rem equivalents for nominal 16px company/metric text and 14px supporting copy. Remove metric nowrap, set grid children min-width:0, and collapse pairs as available space shrinks. Keep each number with its label/qualifier; permit wrapping controls and auto-height rows. Retain visible anchors and eight primary pairs. Preserve six narratives and five Personio bullets in native disclosures, with minimum 44px targets. Verify enlarged text after implementation.

Evidence: directly viewed document-reference.png; supplied-hushh-guideline.txt §§3,6; build.mjs; content.js; dist/style.css; implementation-plan.md.

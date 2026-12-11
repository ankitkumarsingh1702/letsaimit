# Intuit precision audit

The phone render exposed one concrete defect: dark free-standing connections faded into the green background. Updated the reconciliation routes, consolidation merge routes, and their arrowheads to `p.light`. Token outlines, terminal brackets, the central verification lane, and consolidation objects retain `p.ink`.

Matching token pairs align exactly at y120, 152, and 184 and mirror around x200, at x112/288. The lower inputs join at x152/y240 and feed the combined circle/square output without crossing another route. No geometry changes were needed.

Exterior strokes remain 2.4 units; internal dividers and ports remain 1.6. Box depth is the shared 6-unit extrusion with the shared contact shadow. Foreground geometric bounds, excluding soft shadow blur, are x62.8–337.2 and y102.8–271.2. Below y226, geometry stays left of x271.2, clear of the notch. The upper bound leaves at least 36.8 units below the logo band.

Only `art/intuit.js` was patched; this report records the audit.

# 17 — CTA integration

Observed: the narrow rail spans the board height, with a quiet divider and stacked inset cards. Stronger colors stay mainly in the lanes, so a purposeful action can anchor the rail without competing with them.

Adaptation: keep the exact introduction near the desktop rail’s top and bottom-anchor “Start a conversation” linking to `/#contact`. Use a flex column with an automatic gap, ordinary document flow, and consistent inner padding. The open middle is deliberate breathing room; do not add fake tasks. Preserve .875rem/600 Plus Jakarta Sans, a 2.75rem minimum target, existing primary theme colors, and the 3px accent focus outline. On phones, remove the automatic gap and group introduction and CTA above the lanes. Each option keeps one complete paragraph inside its ribbon.

Risk: fixed rail height or overflow clipping could conceal a wrapped CTA or its focus ring under enlarged text.

Verified: personally viewed the reference image and read guideline/native sources.

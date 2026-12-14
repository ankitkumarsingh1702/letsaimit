# Phone reading order

Agent: `/root/services_plain_clarity_lead/layout_phone`

`services.js` and generated `dist/services/index.html` place each h3 immediately before its own list. `dist/services-editorial.css` stacks that pair at <=36rem container width with an 8px gap, permits wrapping, and sets 16px/600 titles with 14px support. `dist/pages.css` retains 24px phone gutters; the shared heading token becomes 22px. No Services ordering override, hidden detail, clipping, card, or artwork column appears.

Action: retain DOM adjacency, the container breakpoint and open lists; no correction required.

Blockers: none. Source inspection only.

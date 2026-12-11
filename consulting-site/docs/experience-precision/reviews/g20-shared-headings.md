# G20 — Shared headings and two-size cards

**PASS.** The shared `#main .section-heading > h2` rule retains inherited Plus Jakarta Sans, centered alignment, weight 500 and the global heading token: 24px normally, 22px at the phone breakpoint. The gallery stylesheet does not override this role.

Cards define only two size tokens: company names at 16px and all remaining text at 14px. Dates, roles, actions and expanded details use the copy token; expanded `h4` and paragraphs inherit it. Media/container queries change geometry, not typography.

Recorded browser measurements confirm matching section headings in all 13 cases, 14/16px card text at normal size and 28/32px with doubled root text. Opening all eleven disclosures at 390px retains the same two sizes. No changes recommended.

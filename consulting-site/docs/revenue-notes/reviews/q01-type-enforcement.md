# Q01 — Type enforcement

**Pass:** All six titles resolve to 1rem (16px); descriptions, intro and numeric badges to .875rem (14px). ID-scoped declarations beat base h3, summary and paragraph rules. Native open/closed states introduce no font overrides. Plus Jakarta Sans remains inherited throughout. Section h2 preserves --heading: 24px, or 22px at ≤560px.

**Finding:** revenue-notes.css:119,139 hard-code weight 650 for titles/badges, overriding base --weight-heading:500 and its “Components do not set extra weights” rule. Use the shared weight token if that constraint still applies.

**Scaling forecast:** rem typography enlarges correctly (32px/28px at a doubled root), but the 38px badge with 4px borders leaves only 30px internally; two-digit labels may crowd at enlarged text. Make badge dimensions font-relative. Static review only; no rendered overflow claim.

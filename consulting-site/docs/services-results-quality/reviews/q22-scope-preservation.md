# Q22 — Scope and preservation

No actionable defect found.

Observed: `build.mjs` replaces former `#proof`/standalone `#personio` output and adds scoped Results CSS; `section-headings.js` changes only Services. Stylesheet selectors target `#services` or `#proof`, including conditional rules. Service data mapping remains; Results maps all six narratives, retaining `#personio`, original qualifiers and work bullets.

Supplied evidence: `docs/scoped-revision-check.json` reports identical unaffected body, 9 titles/27 bullets, 6 narratives, 2 qualifiers/5 work bullets, 22 valid fragments and no duplicate IDs. Native/React body plus 45-asset parity and eight behavior passes are supplied evidence. Inspected source does not contradict these findings.

Limit: source-only review; no independent runtime/browser checks or rebuilds.

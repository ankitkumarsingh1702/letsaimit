# Q08 — Numerical accuracy

Observed `results.js` and `content.js` against v24 `content.js` (`e9fd682`).

No defect. All six original narratives, eight primary values, two Personio metric qualifiers, and five work bullets are preserved exactly in generated markup. Personio retains explicit 2026 context. EUR 646K remains annual ARR at stake; 12,200 remains 2027 program scope; 80%+ remains a target (“toward”); 1,233 remains estimated annual rework hours; $4.2B AOV remains automated deal scope. Escaping round-trips the source strings, including `<1 hr`, without changing numerical claims.

Action: none.

Limit: source-only comparison and pure render inspection; no browser or visual verification.

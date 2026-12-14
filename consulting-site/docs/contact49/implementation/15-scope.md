# Implementation 15 — Contact scope verification

Implemented `react-work/dhiraj-portfolio-react/scripts/verify-scoped-revision.mjs` as the current contact revision audit against public v48, commit `ed8411ad8edf7f502e943dada68331693f99800e`. The archived footer audit and all other historical artifacts remain unchanged.

## Enforced boundaries

- Pins 13 historical artifacts by SHA-256, including the original audit, original React runtime, both manifests, native sources, both HTML routes, and relevant styles/runtime.
- Requires native HTML to be byte-identical to v48 after replacing only `#contact` and the exact approved Privacy paragraph. Services permits only that paragraph change.
- Preserves the contact wrapper, the literal existing heading markup, both route headers and footers, `content.js`, and `page-chrome.js`. Native `build.mjs` permits only the Privacy sentence replacement.
- Requires complete native/React body parity, ignoring only comments and formatting whitespace; checks four labeled fields, required/optional semantics, an initially disabled fieldset, visible submit action, authentic LinkedIn icons/profile, real email/copy data, and no navigation or disclosure.
- Compares native and React runtime changes to explicit transformations of their pinned originals: contact import/initializer, cleanup, the truthful copy failure message, and removal of two obsolete React contact comments. All unrelated runtime bytes remain exact.
- Preserves 57 existing native production files and 55 shared assets/styles exactly. Allows only Contact HTML/CSS/runtime changes, the narrow Services Privacy change, and two new shared controller modules. Every controller/CSS copy must agree.
- Requires exact native, public and React build inventories. There is no QA bypass. Checks all Contact CSS selectors remain rooted at `#contact`, rejects global rules and escaping sibling selectors, and verifies the current 58-entry asset manifest.

## Verification performed

The snapshot audit passed at `2026-12-14T04:33:33.033Z`; evidence is `implementation/15-snapshot-scope-audit.json`. It covers the bundled native production snapshot and built React export, with 63 Contact CSS selectors checked.

The actual-checkout run passed all earlier source/markup/runtime checks and correctly failed at the production inventory while `16-contact-measure.js` and `17-contact-check.html` were present. That evidence is `implementation/15-scope-audit.json`; it is intentionally a failed development-stage report. Root subsequently confirmed both files were removed and is running the final strict audit to `contact49/final-scope.json`.

A focused CSS guard check accepted scoped grouped rules and rejected eight global/escaping/import/nesting cases. No build, browser operation, publication, historical modification, or production change was performed by this contribution.

Final CLI, run from the React root:

```bash
node scripts/verify-scoped-revision.mjs --native-root /workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout --output /workspace/scratch/ebccf2f20296/contact49/final-scope.json
```

This is a static scope audit. Runtime behavior, geometry, focus, contrast and live publication remain separate verification responsibilities.

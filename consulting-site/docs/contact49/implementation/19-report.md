# Implementation 19: shared contact asset parity

**Observed result: PASS.** Ran `19-sync-check.mjs` once with the specified native and React roots; exit status was 0. Full paths, SHA-256 digests, byte counts, comparison results, and timestamps are in `19-parity.json`.

| Asset | Copies checked | Exact byte comparisons |
| --- | --- | --- |
| `contact.js` | Native root, React `src/gallery`, React `reference` | 2 / 2 passed |
| `contact-editorial.css` | Native `dist`, React `public`, React `dist`, React `reference/current-published` | 3 / 3 passed |
| `contact-form.js` | Native `dist`, React `src/behavior`, React `public`, React `dist`, React `reference/current-published` | 4 / 4 passed |
| `contact-submit.js` | Native `dist`, React `src/behavior`, React `public`, React `dist`, React `reference/current-published` | 4 / 4 passed |
| `app.js` | Native `dist`, React `reference/current-published` | 1 / 1 passed |

The three shared assets (`contact-editorial.css`, `contact-form.js`, and `contact-submit.js`) each have exactly one entry in React's `reference/preservation-manifest.json`. Every inspected copy matches both that entry's byte count and its SHA-256 digest: 14 / 14 manifest comparisons passed. All 19 files were readable.

The standalone script uses Node built-ins and `Buffer.equals`, without text normalization or external dependencies. It writes JSON evidence even when parity fails, and exits nonzero for missing files, unequal bytes, malformed or duplicate manifest entries, or mismatched manifest metadata. Optional `--native-root`, `--react-root`, and `--output` arguments support reruns from other locations.

Rerun:

```sh
node /workspace/scratch/ebccf2f20296/contact49/implementation/19-sync-check.mjs
```

This is evidence about local copies at the recorded run time. It does not certify broader section preservation, form behavior, rendering, or any published deployment. No production files were changed. No corrective action is proposed from this parity check.

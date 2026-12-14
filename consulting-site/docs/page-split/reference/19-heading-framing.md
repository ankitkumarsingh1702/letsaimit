# Reference review 19 — Shared heading frame

## Reference observation

The inspected Mia portfolio reference reserves its largest type for the identity hero. Its section headings stay modest and repeat along a stable reading rail. That restraint supports a dedicated Services page with the existing compact title treatment rather than another oversized poster hero.

## Current source finding

The earlier h2-only risk is now addressed. `dist/section-headings.css` targets `.section-heading > :is(h1, h2)`, so the Services route's semantic h1 receives the same inherited `--heading` size, 500 weight, centered alignment and balanced wrapping as the other section headings. The underlying token is 1.5rem on desktop and 1.375rem below 560px: 24px and 22px at the default root size.

`section-headings.js` preserves the shared highlight markup and adds Personio and How I work titles. Light/dark selection fill, plum ink, fine outline and four coral corner handles remain token-driven. `services.js` correctly changes category/capability semantics to h2/h3; the scoped class rules still keep both item roles at 16px.

## Recommendation and boundary

Retain this shared renderer and selector. Verify the final `#services-title` as an h1 without increasing its visual size, and check categories separately by class so their semantic h2 tags do not inherit section-scale typography. Keep all section titles centered while reading copy remains left aligned.

This is a reference/source review. No browser, physical-device or pixel comparison was performed.

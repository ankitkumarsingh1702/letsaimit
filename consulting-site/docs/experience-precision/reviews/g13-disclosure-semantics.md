# G13 — Disclosure semantics

PASS for the current authored records. Native and React markup retain actual `details`/`summary` controls without custom keyboard interception. Each company uses distinct title/detail IDs and matching `aria-controls`; both initializers synchronize `aria-expanded` on `toggle`. React mounts its initializer through `App`’s effect.

Full roles, grouped details, skills, and both Intuit positions remain reachable. Text interpolation uses HTML escaping, including content passed through React’s `dangerouslySetInnerHTML`; IDs and logo dimensions remain trusted authored inputs. Detail headings are real `h4` elements inheriting the 14px copy size, with no pseudo-heading text.

`browser-checks.json` confirms no duplicate IDs, all eleven disclosures opening, both Intuit positions visible, Enter closing Intuit, and unchanged 14/16px expanded typography. Space and screen-reader announcements are not recorded. The explicit initial `aria-expanded="false"` depends on JavaScript synchronization.

# Implementation 12 — contact accessibility

Additive fragment only: append `12-accessibility.css` after the contact component styles. Production files were not edited.

- **Focus evidence:** `dist/editorial.css` already gives links, buttons, inputs and textarea a 3px editorial-accent outline with a 5px offset, plus `Highlight` in forced colors. Contact styles do not suppress it, so the fragment adds no duplicate focus rule.
- **Motion evidence:** `dist/style.css` disables transitions and animations for reduced motion, but its global `.button:hover` still translates the submit button. The fragment removes that remaining contact-only offset.
- **Print conflict:** the legacy `dist/style.css` print selector `.contact-section form` hides all four fields. The scoped `#contact #contact-form` override restores the form; labels and controls receive system colors, and field groups avoid page breaks. The external rail is unchanged.
- **Forced colors:** system-color surfaces, field borders, button borders and disabled states remain explicit; grain/fold pseudo-elements are removed. Shared focus behavior is retained. System color keywords are intentional accessibility exceptions to the editorial palette; no new brand color or type size is introduced.
- **No JavaScript:** current `contact.js` renders all four fields inside an initially disabled fieldset and includes a genuine mail link. The fragment preserves those fields and the standard submit control, hiding only the unavailable copy action under `scripting: none`. That media query does not detect a script download/runtime failure when scripting itself is enabled.

Checks were source-only against `contact.js`, `dist/contact-editorial.css`, `dist/style.css`, `dist/editorial.css`, and the stylesheet order in `build.mjs`. Every selector is scoped to `#contact`; existing rem-based type tokens and outer dimensions are untouched. No browser, print rendering, keyboard walkthrough, publication, or production mutation was performed.

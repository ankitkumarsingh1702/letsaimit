# Contact v49 frontend coordination

## Reviewed source

Read the actual v48 native `contact.js`, `dist/app.js`, `build.mjs`, React `src/gallery/contact.js`, `src/behavior/portfolio.js`, `src/components/Contact.jsx`, `src/components/PrivacyDialog.jsx`, contact data, build/parity scripts and relevant existing tests. This is a source review, not a browser or deployment claim.

## Recommended frontend contract

Keep `#contact` and `#contact-form`; show the existing four fields directly. Remove the accordion, identity block, Explore links, standalone intro, mail badge and `copy-message` control. Keep one ordinary form action and the requested LinkedIn/mail/copy row beneath it. Preserve field keys and existing limits:

| Label | Payload key | HTML type / autocomplete | Limit | Requirement |
| --- | --- | --- | --- | --- |
| Name | `name` | text / name | 100 | Required |
| Company | `company` | text / organization | 140 | Optional, as in current source |
| Work email | `email` | email / email | 200 | Required |
| How can I help? | `message` | textarea | 5000 | Required |

Use visible labels with `for`/`id` pairs. Do not rely on placeholders as labels. Keep input text at 16px. Native required/email validation plus trimmed name/message checks prevents whitespace-only submissions. Company must not quietly become mandatory without a product reason.

### Current submit behavior

The user explicitly owns the future Google Sheet backend. The current build must not transmit or persist form values and must not claim delivery. Replace the current mailto form submit, draft wording and composed-message state.

Recommended adapter contract:

```js
export async function submitContact(payload) {
  // Replace this adapter when the owner's backend is ready.
  // payload = { name, company, email, message }
  return { status: 'not-configured' };
}
```

Call it only after validation. In the current default state, a valid submit keeps all field values and displays: **“Sending is not available yet. Please use email below.”** in a `role="status"` / `aria-live="polite"` region. It must not open an email app, navigate, clear inputs, log personal values, or show “sent.” A failed operation also keeps entries. The interface should not display Google Sheet implementation details.

Keep a conventional **Send message** action for the complete frontend. The conditional status makes the actual current behavior honest. If the primary agent chooses a permanently disabled preview action instead, make that unavailable state explicit; do not leave a live action silently doing nothing.

Avoid a bare form with an implicit GET action: without the handler, that can put entered details in the URL. The existing initially disabled fieldset is a useful progressive guard. Attach the submit handler first, then enable the fieldset; with JavaScript unavailable, the two ordinary contact links still work. Use a concise noscript fallback only when JavaScript is disabled.

### Later backend integration

Document the adapter and its exact payload in developer documentation. The owner can replace the stub with their own endpoint request. Do not invent a Google Apps Script URL, spreadsheet ID, credentials, hidden submission flow or a `no-cors` request. A future success state and reset must follow an explicit accepted backend response; an opaque response is not delivery confirmation. No backend or Google Sheet integration is implemented or claimed in this revision.

Prefer one shared adapter module used by native and React, or byte-identical mirrors when the current build architecture needs them. There is no need to create a new service, dependency or schema library for this four-field frontend.

## Contact links and discoverability

- LinkedIn destination remains exactly `https://www.linkedin.com/in/dhiraj-mishra-20274717`.
- Email anchor remains `mailto:dhirajkmishra184@gmail.com` and displays the actual address or a clearly named Email label.
- Use the existing authentic LinkedIn light/dark assets, with empty image alt text when visible link text supplies the name.
- A normal anchor can use `rel="me"` for the profile; no forced new tab is necessary. Add an accessible name such as “Dhiraj Mishra on LinkedIn.”
- The separate copy icon is a `type="button"` with `aria-label="Copy email address"`, `title="Copy email address"`, the existing `.copy-email` hook and exact `data-email` value. Preserve the tested clipboard fallback and focus return.
- Do not add artificial SEO text to the visible section. Existing route titles/canonical/meta descriptions need not change. If Person structured data is added for the explicit SEO request, restrict it to verified name, site URL, email and LinkedIn `sameAs`, without inventing claims or contact attributes.

## Necessary related change: Privacy copy

The current Privacy dialog says the form opens an email draft. That becomes false when this behavior is removed. Update only that paragraph in native `build.mjs` and React `src/components/PrivacyDialog.jsx`, consistently on both routes. Suggested wording:

**“The contact form is not connected yet. Your entries stay on this page and are not sent or saved. You can use the email or LinkedIn links to contact Dhiraj.”**

Keep the unrelated appearance, tracker and external-provider paragraphs intact. This narrow correction belongs to the contact scope; do not redesign the footer or dialog.

## Exact native / React synchronization map

| Native source | React equivalent / required sync |
| --- | --- |
| `contact.js` | `src/gallery/contact.js` and `reference/contact.js` |
| `dist/contact-editorial.css` | `public/contact-editorial.css`, built dist, current-published reference and hash |
| Contact block in `dist/app.js` | Contact block in `src/behavior/portfolio.js`; retain React listener cleanup |
| Narrow Privacy paragraph in `build.mjs` | `src/components/PrivacyDialog.jsx` |
| Generated Home and Services HTML | `reference/current-published/` for exact body parity |
| New adapter, if used | Native module and matching React imported module / reference |

The `Contact.jsx` wrapper already supplies the section ID and accessible heading relationship; preserve it. No need to alter `src/data/contact-data.js`, native approved contact destinations or footer renderer.

## Meaningful verification

1. Update the existing form behavior test that currently expects a composed `mailto:` URL. Validate empty/invalid input, whitespace-only values, and a valid four-field payload. Confirm no navigation/network/storage and no success claim for the default stub. Values remain intact.
2. Verify the copy icon works through both Clipboard API and existing fallback; failure gives truthful feedback and focus returns.
3. Verify both ordinary anchors retain the exact destinations and accessible names.
4. Verify initialization and cleanup do not duplicate listeners; Services remains safe with no contact form.
5. Measure phone/desktop and light/dark field widths, labels, action row, email wrapping and 44px control targets. Check the section's existing external 820px rail so v48 footer alignment survives.
6. Use a new contact-scoped preservation comparison against v48. The previous footer-only verifier necessarily rejects these authorized changes and should be archived as historical, not weakened to accept unrelated page changes. Permit only `#contact`, its scoped CSS/runtime and the exact Privacy sentence; protect all other sections and footer geometry.
7. Run native build/syntax and React build/parity. Historical v47/v48 tests remain history and cannot be claimed as new v49 results.

No production files were edited by this review.

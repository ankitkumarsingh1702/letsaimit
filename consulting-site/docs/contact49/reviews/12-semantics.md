# 12 — Semantics

Evidence: native `contact.js` and React `src/gallery/contact.js` have wrapping labels, autocomplete, required attributes, and empty `role="status"`; `<details>` hides the form.

Proposal: remove disclosure markup; preserve DOM/tab order: Name, Company, Work email, How can I help?, Send message, LinkedIn, Email, Copy email. Keep Company optional. Name the form via `aria-labelledby="contact-title"`. Keep status polite and focus stationary; report “Message not sent. Please use email below.” Give copy `type="button"` and an address-specific accessible name. Hide decorative SVGs. Preserve native validation; attach handlers before enabling the fieldset.

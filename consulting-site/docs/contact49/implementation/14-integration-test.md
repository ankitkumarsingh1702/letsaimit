# Implementation 14: contact integration test

## Changes

Updated only the obsolete contact form test in `react-work/dhiraj-portfolio-react/tests/portfolio.test.mjs`. Its new name is `contact form exposes four fields and preserves unsent values without navigation`. All other tests remain unchanged.

The integration test now verifies:

- Exactly four fields with the approved labels: Name, Company, Work email, and How can I help?. Company is optional; the other fields are required.
- The fieldset and fields are enabled after startup, and none is inside a disclosure or an element marked hidden, inert, or inaccessible.
- The standard action says `Send message`, the status uses `role="status"`, and no `.copy-message` control exists.
- Empty required fields and an invalid email are rejected by the real `reportValidity()` method without navigation, clipboard writes, or a delivery status.
- A valid submission through the default adapter reports exactly `Message not sent. Please use email below.` after the asynchronous tick.
- Every original input value, including surrounding whitespace, remains intact after that unsent submission. No email draft opens and no message is copied.
- Editing the message clears the status.
- Whitespace-only Name and message values produce custom validation errors, return false from `reportValidity()`, and do not navigate or copy.

## Verification

- `node --check tests/portfolio.test.mjs` — passed.
- The rebuilt `dist/index.html` contained `.contact-surface` and `Send message`; the obsolete `Prepare email` and `.copy-message` markers were absent.
- `node --test tests/portfolio.test.mjs` — passed all 10 tests, with zero failures, cancellations, or skips. This includes the replacement contact test and the existing Home and Services hydration tests.

## Scope

The initial inspected build still contained the old contact disclosure. Root rebuilt the app before the integration run, so the passing result above is against the updated contact markup and controller. No production source, other test body, browser state, or deployment was changed by this contribution. DOM visibility is checked here; rendered layout is outside this integration test's scope.

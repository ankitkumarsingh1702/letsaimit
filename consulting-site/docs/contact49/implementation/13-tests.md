# Implementation 13 — Contact controller regression tests

## Contribution

Added `react-work/dhiraj-portfolio-react/tests/contact-form.test.mjs`. No production files or existing tests were edited.

The nine tests import the shared controller and adapter from `src/behavior` and render the actual `contactContents` markup from `src/gallery/contact.js` with the canonical contact data. They use the existing JSDOM dependency and Node test runner; no build output or additional package is required.

## Coverage

- Disabled initial fieldset; handler initialization enables it.
- Required name/email/message validation, including whitespace-only values and malformed email; optional company.
- Exact four-key payload with trimmed values.
- Real default adapter returns `not-configured`, retains the draft, does not reset, and produces the honest fallback message. Request/storage/window-opening boundaries are observed, alongside unchanged location and no JSDOM navigation errors.
- Thrown, missing and unknown responses preserve values and report unconfirmed delivery.
- Only `{ status: 'sent' }` resets an unchanged draft; busy state and button label are restored.
- Duplicate submission is suppressed while pending; a retry works after completion.
- Input/change edits during a pending submission survive confirmed delivery.
- Cleanup is idempotent, removes the submit listener and prevents a late response from changing values or status.
- Repeated initialization leaves one active controller; old cleanup does not remove it.
- Missing form, including explicit `null`, returns safe cleanup.

## Verification

Ran from `react-work/dhiraj-portfolio-react`:

```sh
node --test tests/contact-form.test.mjs
```

Result: **9 passed, 0 failed, 0 skipped** (2026-12-14; Node v24.24.0). The root-synced shared modules and contact markup were present for this run. Full portfolio/build verification remains with the root integration task.

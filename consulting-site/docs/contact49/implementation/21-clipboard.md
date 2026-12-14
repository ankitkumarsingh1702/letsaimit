# Implementation 21 — Clipboard failure regression

Appended one test to `react-work/dhiraj-portfolio-react/tests/portfolio.test.mjs`:

`clipboard failure reports the Email alternative and restores focus without leaving a textarea`

The test rejects the Clipboard API request and makes `document.execCommand('copy')` return `false`. It verifies that both attempts receive the real email address, the visible toast reads exactly `Could not copy. Please use Email.`, focus returns to the copy button, and the temporary textarea is removed. The fallback explicitly focuses that textarea so focus restoration is exercised.

Validation:

```sh
node --test --test-name-pattern='^clipboard failure reports the Email alternative and restores focus without leaving a textarea$' tests/portfolio.test.mjs
```

Result: **PASS** — 1 test, 0 failures; exit code 0.

No existing tests or production files were changed for this contribution.

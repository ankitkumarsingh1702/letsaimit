# Google Sheet connection handoff

The form is frontend only: no backend is implemented, no endpoint is invented, and no delivery is claimed. The current `submitContact(payload)` returns `{ status: 'not-configured' }` without requests. The form preserves values and shows “Message not sent. Please use email below.”

Edit `submitContact` in both maintained adapters:

- Native: `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout/dist/contact-submit.js`
- React: `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react/src/behavior/contact-submit.js`

The payload is exactly `{ name, company, email, message }`. Every value is a trimmed string. Name, email, and message are required; company is optional and may be empty.

Use your own Google Sheet backend’s actual endpoint and response contract. Return `{ status: 'sent' }` only after confirmed backend acceptance. Rejection, errors, and unknown results must preserve the draft; never treat an uncertain response as success. Keep API credentials out of frontend code.

Preserve the form’s pending and revision guards: pending requests block duplicate submissions, and a confirmed success clears only an unchanged draft. Any newer edits remain.

Update the Privacy form sentence only when the backend is connected, describing its actual submission and data handling.

# Privacy wording

Evidence: native `build.mjs:119` and React `src/components/PrivacyDialog.jsx` still claim the form prepares an email draft, conflicting with the required disconnected adapter.

Proposal: replace only the contact-form paragraph, identically in both:

“The contact form is not connected yet and does not send your message. Please use the email link to get in touch.”

This describes the frontend state without suggesting delivery or adding a broad storage promise. Preserve the tracker/appearance paragraph, third-party policies paragraph, dialog markup, title, and close label verbatim.

# Compact social row

Evidence: `contact.js` separates LinkedIn, text “Copy email,” and the full address. Native `dist/app.js` and React `portfolio.js` currently reference that displayed address on clipboard failure.

Proposal: one wrapping row below Submit: bundled LinkedIn icon + LinkedIn (`rel="me"`, existing profile); mail icon + Email (real `mailto:`); separate 44×44px icon button labeled `aria-label="Copy email"`. Use 14px labels, visible focus, decorative icons, no address or “Connect” heading. Keep the working clipboard fallback. Announce “Email address copied.” only after success; otherwise “Couldn’t copy email. Please use Email.” Source review only.

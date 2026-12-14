# Dhiraj Mishra / LetsAimIt — React Export

React equivalent of Dhiraj Mishra’s lead-to-cash advisory portfolio, matching the published Site v49.

- Live: [Portfolio](https://dhiraj-mishra-advisory.one92843.chatgpt.site/)
- Contact: [Get in touch](https://dhiraj-mishra-advisory.one92843.chatgpt.site/#contact)
- Source commit: `11ac1f9c82e1ad0a5da68d01fcab610bebb6b178`
- Exported: `2026-12-14T10:11:02.135225+05:30`
- Baseline: public v48, `ed8411ad8edf7f502e943dada68331693f99800e`.

## Current revision

Contact now shows four fields directly: **Name**, **Company**, **Work email**, and **How can I help?**, followed by **Send message**. Company is optional; the other fields are required. LinkedIn, Email and an accessible 44px copy button sit below the form. The intro, navigation, identity panel, badge and disclosure are removed.

The warm textured surface retains the 820px outer rail, 40px desktop / 24px phone insets and footer alignment. Name and Company share a desktop row and stack in narrow containers. Plus Jakarta Sans uses 14px labels/status/social text and 16px inputs/action text. The shared **Get in touch** heading remains 24px desktop / 22px phone.

Changes are confined to Contact, its runtime and the accurate Privacy form sentence. Header, footer, other sections and unrelated behavior are preserved against v48.

## Frontend and Google Sheet handoff

**No Google Sheet or backend is connected.** `submitContact(payload)` currently returns `{ status: 'not-configured' }` without requests, storage or navigation. Valid submission retains values and reports “Message not sent. Please use email below.” The separate Email link remains a real `mailto:` link.

Connect your backend through both maintained `contact-submit.js` adapters below. The payload is exactly `{ name, company, email, message }`, with trimmed strings. Return `{ status: 'sent' }` only after confirmed acceptance; only an unchanged draft may then clear. Preserve pending/revision guards and update Privacy when actual data handling changes.

## Source map

Native paths belong to the separate native checkout; React paths belong to this export.

| Native source | React equivalent |
| --- | --- |
| `contact.js` | `src/gallery/contact.js`, `src/components/Contact.jsx` |
| `dist/contact-form.js` | `src/behavior/contact-form.js` |
| `dist/contact-submit.js` | `src/behavior/contact-submit.js` |
| `dist/app.js` | `src/behavior/portfolio.js` |
| `dist/contact-editorial.css` | `public/contact-editorial.css` |
| `dist/assets/` | `public/assets/` |
| `build.mjs` | `scripts/build.mjs` |

`reference/current-published/` holds the native reference snapshot; `reference/preservation-manifest.json` records preservation metadata. Native authored `dist` files must not be deleted as disposable output.

## Run

Node.js 22.12 or later:

```bash
npm ci
npm run dev
npm run build
npm run preview
npm run verify
npm test
node scripts/verify-scoped-revision.mjs
```

Serve `dist` from the domain root. Home and Services are prerendered and retain essential content without JavaScript.

## Recorded verification

Native build/runtime syntax, React build, Home/Services body parity and scoped preservation passed. The final whole-suite run passed 25 tests with no failures or skipped cases. The semantic audit passed all 28 checks.

Ten local Cloud Chrome layout cases passed: 320, 390, 800 and 1440px in light/dark, plus 390px with a 32px root in both themes. Scrollbar-adjusted client widths are recorded. These are controlled viewports and root-text enlargement, not physical-phone, Safari or browser-zoom coverage. Submission retained drafts; copying the actual email succeeded.

Publication succeeded. The live Contact section and exact footer alignment were verified. A public desktop screenshot was captured and visually reviewed; keyboard traversal through the fields and actions showed 3px focus rings. Local-preview screenshot capture timed out and is not counted as visual approval. See `docs/contact49/` for the full evidence, 52-contributor roster and backend handoff.

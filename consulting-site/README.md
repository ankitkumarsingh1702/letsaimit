# Dhiraj Mishra / LetsAimIt — React Export

React equivalent of Dhiraj Mishra’s lead-to-cash advisory portfolio, matching the published Site v49.

- Live: [Portfolio](https://consulting.letsaimit.com/)
- Contact: [Get in touch](https://consulting.letsaimit.com/#contact)
- Source commit: `11ac1f9c82e1ad0a5da68d01fcab610bebb6b178`
- Exported: `2026-12-14T10:11:02.135225+05:30`
- Baseline: public v48, `ed8411ad8edf7f502e943dada68331693f99800e`.

## Current revision

This presentation revision is prepared for the dedicated consulting release. The release PR and parity ledger record the actual deployment and live verification.

Home now contains Hero → three credibility boxes → Where revenue gets stuck →
Services I offer → Results → How I work → What colleagues say → Get in touch.
The complete original work history moves to the existing `/services/` route,
labelled **Experience**, with its own page heading. Old Services/result bookmarks
resolve to their new Home sections; old Home work-history bookmarks resolve to
Experience, preserving their query and fragment.

The requested hero uses Plus Jakarta Sans at one consistent headline size,
retaining the black/plum treatment, architectural guides and photographic base. **Book Call** opens the supplied Google Calendar booking page in a new tab;
**Explore services** scrolls to Home's service section. Credibility is a separate
three-box section: **19 yrs / Industry experience**, **$1.7B / Migration program**,
and **50% / Faster quoting**.

The existing Services carousel now contains six plain-English offerings across
its three categories, with visible audiences and six corresponding native SVG
illustrations. Its six-second autoplay, pause/resume control and pointer, focus,
visibility and reduced-motion guards are preserved.

Results retains the other company cards. The two Personio cards now show only
four supplied facts: €646K in annual revenue exposure identified, 1,233 hours of
annual rework identified, a roadmap targeting 80%+ automation, and pricing
requirements covering 12,200 renewals. These are not presented as achieved savings
or achieved automation.

How I work offers six engagement types in the existing board treatment. Native
expandable rows reveal each option's timing and deliverables; “Suggested duration”
is not a displayed heading. The booking CTA uses the same supplied calendar page.

The preservation gate retains the immutable original snapshots, explicitly moves
and adapts the requested sections, pins the new section snapshot and four adapted
stylesheets, and protects Contact, recommendations, revenue problems, company
results, work history and the remaining 54 original asset hashes. The contact
backend and email delivery behavior are unchanged.

### Imported Contact revision

Contact now shows four fields directly: **Name**, **Company**, **Work email**, and **How can I help?**, followed by **Send message**. Company is optional; the other fields are required. LinkedIn, Email and an accessible 44px copy button sit below the form. The intro, navigation, identity panel, badge and disclosure are removed.

The warm textured surface retains the 820px outer rail, 40px desktop / 24px phone insets and footer alignment. Name and Company share a desktop row and stack in narrow containers. Plus Jakarta Sans uses 14px labels/status/social text and 16px inputs/action text. The shared **Get in touch** heading remains 24px desktop / 22px phone.

Changes are confined to Contact, its runtime and the accurate Privacy form sentence. Header, footer, other sections and unrelated behavior are preserved against v48.

## LetsAimIt enquiry integration

The consulting deployment uses the existing LetsAimIt Supabase backend. Configure `VITE_CONSULTING_SUPABASE_URL` and `VITE_CONSULTING_SUPABASE_PUBLISHABLE_KEY` on the consulting branch. Only a public `sb_publishable_` key belongs in this browser build; never configure a service-role or secret key here.

On a validated Send action, `src/behavior/contact-submit.js` posts to `/rest/v1/rpc/submit_consulting_enquiry` with `{payload:{submissionId,consent:{agreed:true,version:'2026-12-14'},data:{name,company,email,message}}}`. The visible processing notice explains that sending shares the enquiry with approved admins so they can respond. It is not marketing consent.

A complete matching backend receipt confirms durable acceptance and permits an unchanged draft to reset. Notifications and admin recipients are owned by the backend. The UI says **Message received**, which is not a claim of inbox delivery. Unknown/error/timeout responses retain the draft and the request UUID for an exact retry; editing the payload creates a new attempt. No enquiry drafts or keys are written to browser storage. The separate Email link remains a real `mailto:` link.

The supplied reference snapshot remains unchanged. `npm run verify` declares
only the existing contact/privacy changes and the requested local reorganization,
booking/navigation, hero, Services, Personio and engagement adaptations. The new
requested-section fixture is hash-pinned; all other preserved markup and assets
remain checked. Historical scoped checkers under `docs/` describe earlier exports,
not the current local layout.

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
```

Serve `dist` from the domain root. Home and Services are prerendered and retain essential content without JavaScript.

## Original export verification

Native build/runtime syntax, React build, Home/Services body parity and scoped preservation passed. The final whole-suite run passed 25 tests with no failures or skipped cases. The semantic audit passed all 28 checks.

Ten local Cloud Chrome layout cases passed: 320, 390, 800 and 1440px in light/dark, plus 390px with a 32px root in both themes. Scrollbar-adjusted client widths are recorded. These are controlled viewports and root-text enlargement, not physical-phone, Safari or browser-zoom coverage. Submission retained drafts; copying the actual email succeeded.

Publication succeeded. The live Contact section and exact footer alignment were verified. A public desktop screenshot was captured and visually reviewed; keyboard traversal through the fields and actions showed 3px focus rings. Local-preview screenshot capture timed out and is not counted as visual approval. See `docs/contact49/` for the full evidence, 52-contributor roster and backend handoff.

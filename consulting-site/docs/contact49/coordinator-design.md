# Contact simplification: design contract

## Scope and evidence

Read the current native contact.js, dist/contact-editorial.css, contact behavior in dist/app.js, and the existing editorial palette. The current section has a split identity panel, Explore navigation, contact controls, and a collapsed four-field composer. The latest request replaces that composition with a directly visible form and a minimal social row. No new reference image is attached to this request, so do not claim an exact new-image match.

## Approved direction

Keep the existing Get in touch heading and its shared alignment. Place one centered, compact writing surface on the existing 820px external Contact rail, which also preserves v48 footer alignment. Use the established warm paper/plum appearance, a fine grain, and a quiet confident plum top rule or small honey corner detail. Do not introduce a new illustration, badge, dashboard, separate identity card, or decorative text.

The form contains exactly four labeled controls in this reading order: Name, Company, Work email, How can I help? Name and Company may share two equal desktop columns; stack them when their container becomes too narrow. Email and message span the form. All fields are open by default, with labels outside placeholders. Keep input and textarea text at 16px, labels/support/actions at 14px, and the established section-heading role (24px desktop / existing 22px phone). Do not create a contact-specific fourth size.

Use modest internal padding and a 16px field gap. Preserve the existing external Contact edges: up to820px, desktop40px inset, phone24px inset. Width comes from the available rail; avoid fixed field widths and a large left/right split. A small submit action follows the fields. Below it, use a single compact row containing LinkedIn, Email, and an icon-only copy-email button. Wrap the row naturally on phones. Links and the copy control need44px hit areas, clear focus styling, and readable labels/accessibility names. The official LinkedIn icon can remain decorative beside its text.

Remove the introductory paragraph, identity panel, independent-advisor copy, LetsAimIt parent link, Explore block, Write a note disclosure, oversized mail badge, and email-draft explainer. Do not add scope, length, phases, or other text copied from the generic master prompt.

## Frontend-only submit contract

The user will connect their own Google Sheet backend. Do not report delivery or write to any Sheet now. Keep a single documented adapter point with payload {name, company, email, message}. Preserve entered values on validation or delivery failure. Never put endpoint secrets or Google credentials in browser source.

Recommended default: show a normal Send message action, run native constraint validation, and when no adapter/endpoint is configured display the short status “Message not sent. Please use email below.” Keep the entered fields intact. This status is only shown after a valid submit; no permanent technical setup text is needed in the product UI. Do not show success, clear fields, log personal input, persist form data, or fire a request before a working adapter is configured. A future integration may show success only after its real server response confirms acceptance. Email and copy remain working contact alternatives.

The alternative of retaining Prepare email would remain truthful but conflicts with the requested Sheet-oriented frontend. Avoid silently retaining its automatic mailto composition handler. Update the Privacy copy in both native and React to describe the actual current behavior; the previous claim that the form prepares a draft becomes stale.

## SEO and semantics

LinkedIn must remain a real anchor to the existing exact profile URL. Email must remain a mailto anchor using the existing address. The copy icon is a button, not an SEO link, and needs aria-label="Copy email address" with confirmation through the existing polite status/toast. Preserve or add the exact LinkedIn profile in the existing person sameAs metadata if the project already owns that entity; avoid duplicate/conflicting structured data. Do not claim SEO ranking improvements.

## Acceptance checks

1. Exactly four named controls, visible without a disclosure click; labels and autocomplete/type attributes are correct.
2. No Explore/identity/promo blocks remain inside#contact. No other section or footer geometry changes.
3.320px,390px,tablet and desktop layouts show complete fields/social controls without horizontal overflow. Name/Company stack cleanly when necessary.
4. Inputs and textarea use16px, labels/actions use14px, shared section title remains the existing role; local PJS is loaded.
5. Both light/dark appearances use existing tokens; focus is visible; backgrounds never become a sterile white block.
6. Invalid submission is blocked. Valid unconfigured submission never claims delivery, resets values, opens mailto automatically, sends a request, or persists data.
7. LinkedIn/mailto destinations are exact. Copy confirmation occurs only after a successful clipboard write; failure provides an honest alternative.
8. Native and React markup, CSS, assets and behavior match. Privacy copy accurately reflects frontend-only behavior.
9. Public version is verified after the normal authorized deployment, with measured coverage distinguished from screenshots/physical-device tests.

## Review status

Design/source proposal only. No production changes, new-image visual claims, browser tests, deployment, or implementation approval are asserted by this initial review.

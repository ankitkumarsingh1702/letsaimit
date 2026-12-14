# 11 — Social and action placement

**Reader:** `/root/footer47_reference_orchestrator/reference11_social_actions`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the returned image. I read the complete `footer47/BRIEF.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, and §3 typography in `upload/husshdesignguideline(5).txt`.

The reference uses a right-hand contact group and tiny social icons in its lowest strip. Our much smaller destination set is clearer when the existing actions form two compact, aligned pairs in the sheet rather than being duplicated across a column and an icon-only lower row.

Use **LinkedIn** and **Email** as visible 14px labels in the third unheaded column, each paired with its current genuine logo or mail icon. Retain both LinkedIn theme assets and their switching classes; preserve `contact.linkedin`, `mailto:${contact.email}`, and the exact accessible names “Dhiraj Mishra on LinkedIn” and “Email Dhiraj Mishra.” Keep decorative images empty-alt and the mail SVG hidden from assistive technology.

Place **Privacy** and **Back to top** in the fourth column, also at 14px. Privacy remains the existing button with `.privacy-button`; Back to top remains an anchor to `#top` with its existing accessible name. Present these as restrained utility actions, without inventing another CTA or a category heading. Their first baselines should align with the adjacent Home/Services and company/location groups below the 24px brand row.

Each action needs at least a 44px target height and width; visible labels require a footer-specific width override for the existing fixed-width `.nav-icon`. Use normal flow, modest icon-to-label spacing, and natural wrapping. Preserve keyboard focus clearance from the fine dividers.

Leave © 2026 Dhiraj Mishra in the slim lower row. On narrower layouts, move these intact pairs into the shared two-column or single-column flow without hiding labels. This retains the reference’s quiet social/action hierarchy while making every actual destination immediately understandable.

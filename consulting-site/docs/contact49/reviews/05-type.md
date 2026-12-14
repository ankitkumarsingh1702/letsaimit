# Type review

Evidence: `dist/section-headings.css` supplies 24px/600 headings and the approved 22px phone exception. Current `dist/contact-editorial.css` also applies its blanket 14px rule to controls and submit; shared `dist/style.css` supplies 7px label-to-input spacing.

Proposal: preserve the shared heading; use input/textarea 16px/400, submit 16px/600, labels 14px/600, status/social 14px/400. These remain the only 24/16/14 roles, with the existing phone heading exception. Keep 7px label proximity, 16–20px field separation, and zero tracking outside headings. Remove obsolete panel type overrides and mirror the scoped rules in React. Source review only.

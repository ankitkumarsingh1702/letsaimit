# G02 — exact two-size typography

In `dist/experience-gallery.css`, change `.career-gallery-title` from `1.25rem` to `1rem` (16px); use `line-height:1.375` (22px), retain weight 700, and remove negative letter spacing. Delete the `font-size:1.125rem` title override inside the `36rem` container query. Company text must stay 16px through every grid breakpoint.

Change `.career-gallery-summary` and `.career-gallery-detail` from `1rem` to `.875rem` (14px). Retain weight 400 and `line-height:1.55`. Existing period, launch, and More-about font sizes are already correct: 14px. Keep dates 400 and both actions 600; retain their current 1.45 line-height and 44px targets. Do not change the shared section heading: 24px desktop/22px phone.

Set `.career-gallery-card` to `font-family:"Plus Jakarta Sans",sans-serif; font-size:.875rem; font-weight:400; line-height:1.55`. This supplies the sole default size. Explicitly normalize nested headings, paragraphs, lists, and metadata to `font-size:inherit`; heading element defaults must not introduce additional sizes.

Minimal additions, all scoped beneath `#experience`:

- `.career-gallery-role`: `margin:6px 0 0; font-size:.875rem; font-weight:500; line-height:1.5; overflow-wrap:break-word`. Keep ordinary word wrapping, automatic height, and full expanded titles; no clamping or manual breaks. DocuSign’s long title should occupy however many lines its width requires.
- Detail position/group headings: `margin:0; font-size:inherit; font-weight:500; line-height:1.5`.
- Position dates/metadata: `margin:4px 0 0; font-size:inherit; font-weight:400`.
- Nested paragraphs/lists: `margin:8px 0 0`; lists `padding-inline-start:18px`, adjacent list items `margin-top:6px`.
- `.career-gallery-position + .career-gallery-position`: `margin-top:16px`.

Intuit’s expansion needs two position blocks: “Senior Technical Program/Product Manager at Intuit” / Jul 2018–Nov 2019, then “Technical Product Manager Through Synthesis Systems” / May 2017–Jun 2018, each with its own achievement. Never infer employment type.

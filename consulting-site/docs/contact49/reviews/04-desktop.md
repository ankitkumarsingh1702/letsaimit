# Desktop review — source only

**Evidence:** `dist/contact-editorial.css` matches the footer’s 820px rail/40px inset. The 1:2 split and nested padding leave roughly 448px for the form. Name/Company already use equal `minmax(0,1fr)` columns, 14px apart.

**Proposal:** Replace the split with one full-width surface, retaining 26px internal padding. Keep equal columns and full-width email/message. Preserve the shared 24px heading gap; use 16px field-row and 8px label-to-control spacing. Reset inherited label margins if using grid gaps. Remove panel minimum heights and 68px decorative bottom padding. Stack through a rem-based container query when text enlarges.

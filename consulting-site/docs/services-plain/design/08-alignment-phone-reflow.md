# Phone and enlarged-text reflow

Reviewer: `/root/services_plain_design_lead/alignment_phone_reflow`.

Inspected `services.js`, `dist/services-editorial.css`, `dist/pages.css`, `dist/style.css` and `dist/section-headings.css`.

Named inline-size containment activates a single title/list column at 36rem, with an 8px gap. Specific Services rules retain 24px phone gutters even below the legacy 360px breakpoint. Zero minimum widths, rem typography, natural wrapping and hanging list indents support enlarged text without fixed heights or clipping. The renderer emits titles and bullets directly, without disclosures. No reflow defect found; retain the current rules. Alternative gutters are a preference.

Source-only review; no personal browser execution.

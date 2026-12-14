# Font sizing and enlarged text

Reviewer: `/root/services_plain_design_lead/font_size_reflow`.

Inspected `services.js`, `dist/services-editorial.css`, `dist/pages.css`, `dist/section-headings.css`, `dist/style.css` and their React equivalents; all five pairs are identical. Shared heading tokens specify 1.5rem desktop and 1.375rem phone; section titles/body use 1rem/.875rem with 600/400 weights. The 36rem container query stacks titles above bullets as text enlarges; wrapping and zero minimum widths support reflow without clipping rules. Bundled Plus Jakarta Sans remains inherited. No sizing defect or required change found. Source-only review; no personal browser execution. Alternate breakpoints would be a preference, not a defect.

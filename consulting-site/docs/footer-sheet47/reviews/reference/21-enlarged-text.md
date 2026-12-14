# 21 — Enlarged text

**Reader:** `/root/footer47_reference_orchestrator/reference21_enlarged_text`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the displayed reference. I read the complete `footer47/BRIEF.md`, current provisional `IMPLEMENTATION-CONTRACT.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, and guideline §3 typography. This is a source/reference assessment, not a browser test.

The reference can retain its dark stage, faint giant lettering, shallow notch, and overlapping sheet when text grows; the sheet must simply become taller. Keep the authentic readable LetsAimIt at `1.5rem`, Home/Services at `1rem`, and company/location, LinkedIn/Email, Privacy/Back to top, and copyright at `.875rem`. At a 32px root these become 48/32/28px. Do not clamp them back down to preserve the miniature reference proportions.

The contract’s rem-sensitive container thresholds are sound: 16rem becomes 512px and 54rem becomes 1728px at this enlargement, so narrow phones use one column and ordinary desktop widths avoid an overcrowded four-column grid. However, the query measures the outer footer; sheet insets and padding reduce usable text width. Treat breakpoint values as provisional until complete controls fit, including genuine icons and padding.

The principal remaining risk is the brand row: a doubled-size unbroken LetsAimIt plus its 22px logo and gap can exceed a narrow sheet. Permit the brand link to wrap, allow its text item to shrink with `min-width:0`, and use an emergency text break when necessary without changing the actual brand string. Likewise let Back to top wrap at spaces beside its icon. Company/location and copyright should wrap naturally, with no fixed row height.

Keep every action at least 44px in both dimensions, but let wrapped text increase its height. Maintain source order, remove desktop divider accents on reflow, and keep real content in normal flow. Only the decorative atmosphere and notch backgrounds may be clipped. No material composition conflict; brand wrapping and compounded padding require explicit implementation attention.

# 20 — Desktop centering

**Reader:** `/root/footer47_reference_orchestrator/reference20_desktop_center`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the returned reference. I read the complete brief, native footer functions, actual palette, supplied typography §3, `.paper`/`.reading` rules, and updated implementation contract. I also verified the existing v46 `#engage` breakout in `dist/pages.css` and matching Results width pattern.

The reference stage, sheet, and huge lettering share one horizontal center. Preserve that common axis with auto inline margins and symmetric insets; do not center the sheet against the viewport while its stage follows the paper. The small readable brand remains left-aligned inside the centered sheet.

**Resolved width decision:** The current paper caps at 960px and reading content at 600px. Root explicitly chose the established engagement breakout for the footer alone: `position:relative; left:50%; width:min(1152px,calc(100vw - 40px)); transform:translateX(-50%); margin-inline:0; max-width:none`. This intentionally lets the footer reach 1152px beyond its unchanged parent, aligning with the existing wide boards. Make no global `.reading` or `#top` change. Center the sheet inside that stage at approximately 84%, capped at 960px.

The **54rem outer-footer threshold** is a reasonable starting point for four columns. Maintain tracks around `1fr 1.35fr 1fr 1fr`, top alignment, and the exact order Home/Services; company/location; LinkedIn/Email; Privacy/Back to top beneath the 24px brand row. Copyright stays below.

**Measurement requirement:** Verify actual viewport bounds and common centering, including scrollbar effects; do not conceal overflow. The 16rem two-column threshold remains conditional on usable sheet space: a 16rem footer with 92% sheet width and 16px side padding leaves roughly 203px before the gap. Verify complete icon/button widths and permit wrapping or one column while retaining 24/16/14px text. No browser tests or production edits were performed.

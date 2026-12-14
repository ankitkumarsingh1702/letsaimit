# 09 — Divider accents

**Reader:** `/root/footer47_reference_orchestrator/reference09_divider_accents`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the displayed reference. I read the complete `footer47/BRIEF.md`, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, and typography §3 of `upload/husshdesignguideline(5).txt`.

The reference uses three very fine vertical rules between four content columns. Each rule has a tiny violet cross at its upper and lower endpoint. The marks establish alignment; they do not resemble prominent borders or interactive controls.

For the proposed separate 24px LetsAimIt brand row, begin the rules only at the four-column content row below it. Place one rule in each gutter between Home/Services; company/location; LinkedIn/Email; and Privacy/Back to top. Keep the rules centered in the gaps, with at least 16px clearance from text and targets. Align their endpoints across the shared content row, allowing that row to grow naturally when the company name wraps. Two stacked 44px targets set a practical minimum height of 88px.

Use 1px rules from the existing footer border token: `rgb(78 57 72 / .12)` on warm paper and `rgb(234 201 215 / .15)` on the dark card. Make the crosses only 5–6px square, with 1px strokes in a restrained violet or plum mix—approximately `#80629F` at 45% opacity in light mode and `#F2B6C5` at 35% in dark mode. Render them through decorative pseudo-elements, without text, accessible labels, or pointer interaction.

When the groups reflow to two or one columns, remove the desktop vertical rules and endpoint crosses. A single subtle horizontal separator above the 14px copyright row retains the reference's order without creating a cramped grid. Keep all focus outlines unobstructed and all real text at the brief's 24/16/14px roles. No additional category headings are needed.

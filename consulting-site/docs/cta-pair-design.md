# Hero CTA pair — design and scope

## User direction

Replace the three displayed hero action items with two actions on one horizontal row across phone and desktop. Follow the attached reference’s pill track, raised inset label and separate arrow zone, using the existing font, blue palette and paper texture.

## Implemented composition

The hero now contains two native anchors: **Let’s talk** links to `#contact`; **Services** links to `#services`. The redundant hero location note is removed. Bengaluru remains in About and the footer. The title, introduction, portrait, header, About collage and all other sections retain the previous markup.

Both links share a two-column grid, the existing Plus Jakarta Sans 14px / 500 role, and the same material geometry. The primary label uses the existing blue token with white text in light mode and navy text in dark mode. The secondary uses a light blue-tinted raised face in light mode and a darker blue-tinted face in dark mode. Fine grain, a 1px contour and a shallow local shadow create depth. No background panel is added around the pair.

The full capsule is clickable. Arrows are inline decorative SVGs with no additional tab stops. Hover/press feedback stays within the button; keyboard focus outlines the entire anchor. Native links preserve browser navigation and work without JavaScript.

## Responsive behavior

The ordinary desktop row is 400px wide with 12px between links. On phones the row follows the existing reading width, capped at 384px, with an 8px gap. Buttons measure about 54px high on desktop and 48px on phones. Both labels stay on one line at ordinary text settings, including 320px frames.

The decorative arrow bay can shrink under enlarged text. At 200% text on the narrowest test frame, Let’s talk wraps internally while both buttons remain in the same row; Services stays intact. Dynamic horizontal label padding protects readable text without shrinking the font. The rest of the page’s preexisting 200% hero-title overflow is outside this focused change.

## Fidelity and review

The attached image, preserved at `docs/references/hero-cta-pair-reference.png`, is the visual reference, not a raster button asset. The layered geometry is implemented with live HTML/CSS so text and destinations remain accessible. The user’s explicit arrow reference takes priority over the generic Sites guideline to avoid arrows.

The verification record distinguishes live browser measurements, source reviews, and screenshot coverage. No physical-device or Safari testing is claimed.

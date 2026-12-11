# Recommendations — editorial composer

## Scope and purpose

This revision changes only `#recommendations`. It helps a first-time visitor read what actual colleagues say about Dhiraj's work. The shared title remains **What colleagues say**. The six existing quotations, their authors and work attributions remain exact. The existing link to all 11 LinkedIn recommendations remains the only external destination in the section.

The Pinterest reference is saved in `../recommendations-redesign/pinterest-reference.png`. Follow its centered composer, three equal image tiles, quiet source line, readable text area and inset bottom toolbar. Translate those proportions into the portfolio's established paper, plum, honey, blush and orchid palette. The reference's video-generation controls do not describe this section's function, so the toolbar provides Previous, a reading position, LinkedIn and Next.

## Typography contract

Use the existing locally hosted Plus Jakarta Sans. Do not add another font or increase quotation size for decoration.

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Shared section h2 | 24px | 22px | 500 |
| Author under the quotation | 16px | 16px | 600 |
| Quote, work attribution, selector label, source, counter and controls | 14px | 14px | 400, or 600 for the active label/CTA |

Use rem units for text enlargement. Keep quotes at 1.7 line height, attribution text at 1.55 and names at 1.45. Use natural wrapping and `text-wrap: pretty`/`balance`; never truncate names, quotations or roles. A larger user-selected text size must expand the layout.

## Composition

- Center the section and its 680px maximum composer. Preserve the established section heading, spacing and selection frame.
- Desktop shell radius: 34px; phone: 26px. Content padding: 26px 28px 24px on desktop, 20px 18px 22px on phone, with 16px inline padding at 360px and below.
- Display three selectors at a time in equal square tiles, in two groups covering all six authors. Give the tray a maximum width of 350px and a 14px desktop / 10px phone gap.
- Keep text within the panel left-aligned. The panel and heading carry the center of gravity.
- Inset the toolbar by 11px on desktop and 8px on phone. Its radius is smaller than the outer shell.
- Desktop toolbar uses one row. At 560px and below, Previous/count/Next form the first row and the full LinkedIn link occupies the second.
- Reserve the intrinsic maximum height of all quotations and selector labels with overlapping grids. Use visibility and inert states, not a fixed height or clipping.
- When the selector tray is narrower than 14rem, use three compact rows with 44px thumbnails and full-width name labels. This preserves readable names at 200% text enlargement on a small phone viewport.

## Color and material

Inherit `--editorial-paper` (#FAF6F0 light / #241F23 dark), ink, muted, accent and semantic tint tokens from `editorial.css`. Blend the shell from 92% paper and the existing blush tint, with a restrained honey wash. Use the established plum primary action. Do not import the reference's white canvas or green action color.

Use the existing fine paper-noise SVG locally at 0.055 opacity in light mode and 0.045 in dark mode. It sits above the opaque panel background and below all content, ignores pointer events and has no animation. Hide it in forced colors. Keep shadows shallow; avoid heavy black shadows, floating decorations and emoji.

## Identity and content

The source provides no verified portraits of these authors. Use the existing company marks associated with their supplied work context: Pebl for Louis, Salesforce for Neha and Jeff, DocuSign for Vijay, Intuit for Matthew. Use DB initials for Darren because his attribution mentions two companies. These are selectors for people, not claims of corporate endorsement. Keep the full person names visible and images decorative in the accessibility tree.

Do not generate a likeness, invent a quote, replace a real author, add ratings, or invent individual LinkedIn destinations. The original excerpts already contain ellipses; preserve them exactly rather than shortening them further.

## Interaction and fallback

Every selector is a native button with an explicit name and pressed state. Previous and Next cycle through all six entries. Arrow keys move from the focused selector; Home/End jump to the first/last person. Focus remains visible when the selector group changes.

Only the selected full quote and attribution enter the live accessibility region. Inactive content is inert and hidden from the accessibility tree. There is no autoplay or timer. Respect reduced motion and forced colors. Controls have a 44px CSS minimum target and visible keyboard focus.

All six complete quotes are rendered in the initial HTML. Without enhancement they are a readable vertical list, the navigation controls stay hidden, and the existing LinkedIn link remains available. Cleanup restores this state and moves focus to the permanent link if a temporary navigation control was focused.

## Source parity and review

Native renderer: `recommendations.js`; native behavior/style: `dist/recommendations.js` and `dist/recommendations-editorial.css`. React uses matching files in `src/gallery`, `src/behavior` and `public`. Keep them identical.

Compare the complete body against version 26 after excluding only `#recommendations`. Compare the complete native/React rendered body without excluding anything, and retain exact asset/style hashes. Browser checks must record actual viewport/client widths, measured type, overflow, panel stability, image loading and keyboard behavior. Distinguish live DOM geometry from screenshots and physical-device testing.

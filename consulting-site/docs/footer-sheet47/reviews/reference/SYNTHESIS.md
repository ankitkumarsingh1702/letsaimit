# Reference synthesis: footer-only revision

## Decision

Use the reference's **dark inset stage, huge faint dotted lettering, overlapping notched sheet, aligned columns, and slim lower strip**, translated into the existing portfolio identity and palette. The authentic **LetsAimIt** brand remains the readable identity; the oversized repeat is decoration. Preserve every existing destination, accessible name, legal string, and Privacy behavior. No reference taxonomy, extra CTA wording, slogans, legal claims, or How I work copy belongs in the footer.

This synthesis follows **24 distinct completed readers**, each of whom personally viewed the PNG and read the brief, native footer, palette, and type guidance. All 24 notes are 251–317 words. They ran with at most two active reader children; no browser or production implementation was performed by this review team. ROSTER.md and roster.json retain the actual task names and evidence paths.

## Exact content distribution

The chosen composition uses the separate brand row favored by readers 07–08. Earlier readers considered an integrated brand/company column; the separate compact row more closely matches the reference's brand-above-columns placement.

| Placement | Exact existing content | Reading role |
| --- | --- | --- |
| Upper-left brand row | Authentic 22px favicon and LetsAimIt link to https://letsaimit.com/ | 1.5rem / 24px |
| Column 1 | Home; Services | 1rem / 16px |
| Column 2 | LetsAimIt Private Limited; Bengaluru, India | .875rem / 14px |
| Column 3 | LinkedIn; Email, with genuine existing assets | .875rem / 14px |
| Column 4 | Privacy button; Back to top link | .875rem / 14px |
| Slim lower strip | © 2026 Dhiraj Mishra | .875rem / 14px |

Use no visible category headings. Align the brand to the first column's text edge, then align the first visible lines across all four columns. Begin with tracks near **1fr 1.35fr 1fr 1fr**, giving the company name more space. Keep the brand row at a minimum 44px target height with about 8–12px before the grid. Two stacked actions need at least 88px; ordinary company/location text does not need artificial button spacing. Copyright sits below one fine horizontal rule.

## Geometry and resolved width decision

The screenshot's stage is approximately 656×410px; its sheet is roughly 522×188px, about 80% of the stage width. The sheet starts near the stage's halfway point and leaves only a slim dark base. These are observed proportions, not required website pixel dimensions. Preserve the relationship while allowing readable content to determine height.

The native paper caps at 960px and ordinary reading content at 600px. **Root explicitly authorized the existing engagement-style breakout for the footer alone:** position relative, left 50%, width min(1152px, calc(100vw - 40px)), translateX(-50%), zero inline margins, and no inherited max-width. Reader 20 verified this established v46 pattern and amended its note. This permits the footer to reach 1152px without changing #top, global .reading, or any other section. Measure actual viewport bounds, centering, and scrollbar effects during implementation; do not conceal overflow.

Center the stage, sheet, and watermark on one axis. Aim for an approximately 84% desktop sheet capped at 960px and about 92% on phones. Start with about 10–11rem of exposed desktop decorative headroom, 70–96px on phones, and a restrained 12–24px dark base. These are starting values to refine in actual rendering. Keep the real sheet in normal flow; position only its atmosphere layer absolutely.

## Watermark, notch, and rules

Use exact **LetsAimIt**, not a new DM monogram or the reference's brand. The watermark can use bundled Plus Jakarta Sans at weight 800, tight tracking around −.06em, and a width near 88–94% of the stage. Let roughly its lower quarter continue behind the sheet. Make it aria-hidden, noninteractive, nonfocusable, and pointer-events:none; it is not another reading-size tier or a second link.

A useful starting dot fill is a 3px lattice with approximately .65px dots in blush at 18% opacity, clipped to the glyphs. Keep a faint solid-text fallback so unsupported clipping cannot produce a rectangular dot field. Clip only the decorative atmosphere. Real text remains opaque and undotted.

Use a **broad shallow central depression** in the sheet's top edge: level outer shoulders to about 26%/74%, short diagonal transitions to a lowered 30–70% center, about 8px deep on desktop and 6px on phones. Root's two-layer decorative polygon approach can carry the subtle border and inset sheet fill. Neither actual content nor focus outlines may be clipped.

Three 1px gutter rules with 5–6px endpoint crosses echo the reference on desktop. Start them below the brand row and leave clearance from text and focus. Remove vertical rules and crosses when the groups reflow. Preserve the quiet lower horizontal rule.

## Palette and type

Use footer-local variables drawn from the actual portfolio palette; do not change global tokens or theme persistence.

| Role | Light sheet | Dark sheet |
| --- | --- | --- |
| Stage | #221C24 | #221C24 |
| Opaque sheet | #FFFAF4 | #2E272D |
| Primary ink | #231E20 | #FFF8F5 |
| Muted support | #574F53 | #D6C9D1 |
| Accent/focus | #66254F | #F2B6C5 |

Readers 15–16 calculated ink/muted/accent contrast on these solid sheet colors as **15.83/7.64/10.42:1 in light mode** and **13.85/9.09/8.50:1 in dark mode**. These are palette calculations, not rendered-browser results. The dark stage/sheet separation is only about 1.15:1; a restrained rose boundary and notch-edge highlight are therefore useful. Preserve the genuine light/white LinkedIn assets and their theme classes.

The current brief's rem-based 24/16/14 roles override the older guideline's seven-step scale. Keep normal tracking and a unitless line height around 1.45–1.6. A source-cascade correction: old dist/style.css declares 13px legal/privacy text, but current dist/pages.css already overrides both to .875rem/14px. Preserve the final 14px role explicitly.

## Responsive and enlarged-text conditions

Keep source order through four columns, a two-by-two arrangement, then one column. Root's provisional container thresholds—default one column, two at 16rem, four at 54rem—respond usefully to text enlargement, but they measure the **outer footer**, not the usable sheet grid. At a 256px outer footer, a 92% sheet with 16px side padding leaves approximately 203px before the column gap. Complete icon-plus-label controls must fit or wrap naturally; raise the threshold if measured crowding remains.

Two particular cases require explicit implementation attention:

- **Enlarged brand:** at a 32px root the 24px role becomes 48px. LetsAimIt plus the logo may exceed a narrow sheet. Use a shrinkable text span, permit brand-link wrapping, and allow an emergency text break without changing the string.
- **Back to top:** preserve the entire label and existing icon, but allow wrapping at spaces and natural control height. Do not let an inherited fixed 44px width constrain labelled links.

Keep company/location and copyright wrapping naturally. Use min-width:0 on grid/flex content, no fixed content heights, no line clamps, and no real-content overflow concealment. Reduce decoration before reducing usable text space. Every action remains at least 44px in both dimensions, with unobstructed 3px focus outlines. Suppress decorative watermark/grain/crosses in forced colors while preserving text, controls, and focus.

## Fidelity checks for implementation

Keep Home at /, Services at /services/ and its exact accessible name, escaped contact.linkedin and mailto contact.email values, exact LinkedIn/Email accessible names, both genuine LinkedIn paths/classes, the existing mail/home icons, and Back to top at #top. Adding footer id=footer must not change the Back to top destination. Privacy remains button[type=button].privacy-button opening the unchanged #privacy-dialog. All three legal strings appear exactly once.

The review team found no unresolved composition or content conflict with the final direction. Remaining work is implementation and actual verification: viewport bounds/common centering, inner-width wrapping, enlarged brand/action behavior, rendered contrast, visible focus, and existing link/dialog behavior. The notes do not claim those browser checks have been run.

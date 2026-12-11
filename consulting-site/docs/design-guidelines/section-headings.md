# Section heading schema and upright revenue notes

The existing `#experience-title` is the reference. The user's explicit request to keep this exact small type scale takes precedence over the generic 28–40px section scale in the cross-project Hushh guide.

## Shared main section headings

All eight main section headings use Plus Jakarta Sans, 24px on desktop and 22px on phone, weight 500, line-height 1.35, tracking -0.02em and centered alignment. Main introductions use 14px, weight 400 and line-height 1.55. The hero and internal item titles keep their existing roles.

The selected word or phrase uses the existing experience heading's blush fill, plum ink, fine frame and four square corner handles. Dark appearance follows the existing selection tokens. No new font family or display scale is introduced.

`src/components/SectionTitle.jsx` and `src/gallery/section-headings.js` hold shared markup. `public/section-headings.css` holds the scoped rules. Work Experience's original markup remains unchanged and matches those rules exactly.

## Six upright revenue notes

Both paper layers have `transform: none`. Order, grid, dimensions, padding, badges, corner icons, cutouts, curved connectors and responsive stagger match Site22. All approved copy and native disclosures are preserved.

| Note | Light face | Dark face |
| --- | --- | --- |
| Quotes | Deep coral #C14B5B | Coral #F7A584 |
| Pricing | Coral #ED805C | Coral #F7A584 |
| Partners | Honey #F7C66A | Honey #F7C66A |
| Invoices | Violet #80629F | Lavender #BAA0D3 |
| System changes | Warm cream #FCE7C3 | Warm brown #49382B |
| Merger | Plum #66254F | Plum #8F376B |

These are direct references to the existing Hushh editorial variables. Text uses a contrasting light or dark foreground for each tone. Fine grain, shallow shadows and the warm page surface remain. There is no new enclosing panel or raster artwork.

Note titles retain 16px/600; explanations retain 14px/400. The 38px badge is decorative. The summary retains a 44px minimum target height. Keyboard focus surrounds the entire paper against the page using the editorial accent; forced colors use the system Highlight color.

Stylesheet order: base, editorial, experience-editorial, experience-gallery, revenue-notes, section-headings.

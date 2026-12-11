# Reference 02: Typography and restraint

## Scope and source

Direct visual review of `upload/image(20261211-090631).png`, supported by the supplied `upload/husshdesignguideline(2).txt`. This is a proposal for `#services` and the header only. The existing portfolio and its approved capability copy were not inspected, so this report does not claim to describe their current implementation.

## Observed in the image

- A small number of sans-serif text treatments carry the full composition: file title, toolbar labels, document heading, paragraph, and prompt. The toolbar visibly says “Arial,” but that is a depicted setting, not proof of the font used for every part of the image.
- “Objective” is darker and heavier than the paragraph. It is only modestly larger. The prompt is also dark and moderately bold; there is no oversized display word competing with the content.
- The filename, document heading, and prompt have strong dark contrast. Paragraph text and toolbar icons are quieter. This creates hierarchy through weight and contrast more than through dramatic scale changes.
- Paragraph lines have generous vertical separation and open letter spacing. The content occupies a clear, stable left edge within the document; the surrounding composition is centered even though the reading text is left aligned.
- Colored highlights stay close to individual phrases. Pink/brown deletion marks and green additions communicate document editing. Most of the page is visually quiet, making those local marks easy to notice.
- Dividers are faint. The toolbar contains several controls, but consistent size and spacing keep it from becoming the first thing the eye reads.
- The overlapping prompt uses one line of instruction and a few strong controls. Its emphasis comes from placement and material contrast as much as from text size.

## Proposed implementation

### Fixed type rules

The user's smaller scale takes precedence over the guideline's 28–40 px section headings and 24–28 px card headings. Keep all text in Plus Jakarta Sans, inheriting the existing loaded font rather than adding another font.

| Role | Size | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- |
| The single merged Services `h2`, desktop | 24 px | 700 | 30 px | about -0.02em |
| The same `h2`, phone | 22 px | 700 | 28 px | about -0.02em |
| Strategy, Systems, Transformation item titles | 16 px | 650–700 | 22 px | 0 to -0.01em |
| Approved descriptions and capability items | 14 px | 400 | 21–22 px | 0 |
| Supporting labels or small visual annotations | 14 px | 500 | 20 px | 0 |
| Header navigation, CTA labels, and service controls | 14 px | 500–600 | 20 px | 0 |

Do not shrink diagram labels below 14 px to make a busy illustration fit. Reduce the illustration's information density instead. Do not use display `clamp()` typography, all-caps eyebrows, decorative category numbers, or a second title styled to compete with the `h2`.

### Heading and copy hierarchy

- Merge the Services label and its existing long introduction into one concise, meaningful `h2`. Use only meaning already present in the approved intro. No separate “Services” eyebrow, duplicate headline, or paragraph that repeats the same promise.
- Keep that one heading centered in a bounded text measure, about 34–40 characters per desktop line. Allow a natural two-line wrap when necessary. Do not insert manual line breaks that make phone wrapping brittle.
- Center the overall group; keep each service's actual reading copy left aligned. Do not center long capability lists merely to achieve a centered composition.
- Put the 16 px category title close to its visual and the 14 px support close to the title. Use space between categories, not bigger type, to establish the three-part structure.
- Preserve the approved capability wording and scope. Where shortening is allowed, remove repetition and jargon without inventing outcomes, metrics, methods, or offerings.

### Contrast and emphasis

- Use the supplied palette: warm paper `#FAF6F0`, elevated warm card `#FFFAF4`, primary ink `#231E20`, muted text `#574F53`, and plum accent `#66254F`. This intentionally translates the image's white document into the requested warm surface.
- Keep essential copy opaque. Do not mimic the image's very pale body appearance by lowering text opacity over gradients or texture.
- Use one local accent per service visual, with quiet blush/orchid/honey tints where useful. If a word is highlighted, its purpose should be emphasis that helps scanning, not a decorative patch across a whole paragraph.
- Do not transfer the image's red strike-through and green revision marks to consulting claims; they would imply errors or pending corrections. Likewise, omit the pictured plus unless a real, named action requires it.
- Keep texture and glow behind the text plane so 14 px reading text remains crisp. Accent hues should not be required to tell the categories apart; their visible titles already do that.

### Header restraint and interaction

Use the same font and 14 px control scale in the header, with weight and the plum focus treatment providing hierarchy. A 14 px label can sit inside a 44 px touch target; target size does not require a larger font. Preserve existing navigation meaning and avoid adding tool-like symbols copied from the reference.

## Decision for the lead

Borrow the reference's narrow hierarchy: a modest dark heading, quieter readable support, local highlights, and spacing that lets an object-centered visual carry the interest. The exact sizes above are constraints, not starting points for enlargement. The visual system should earn depth through warm material, overlap, and precise service illustrations while the text remains compact and clear.

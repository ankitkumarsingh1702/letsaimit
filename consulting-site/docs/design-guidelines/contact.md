# Contact — editorial split composition

Scope: `#contact`. This continues published Site version 27. The shared title, exact form, contact destinations, other sections, footer, existing scripts and asset files remain intact.

## Reference translation

The supplied Pinterest reference has a roughly 1:2 split: a saturated identity tile on the left, a quiet utility tile on the right, compact link columns, a bottom action area, and a raised tilted badge. Those relationships guide this section. Desktop uses an 820px centered rail, a 16px gutter and 26px panel padding. The left panel carries Dhiraj’s name, independent advisory role, existing offering and LetsAimIt link. The right panel carries useful page links, the existing LinkedIn destination, the literal email, Copy email and the original Write a note form.

The reference’s oversized Kresna lettering is intentionally replaced by faint envelope-fold linework. Readable background lettering would introduce a dominant new display size. This choice preserves the requested small typography while retaining a quiet layer beneath the tiles. The raised envelope badge is decorative, hidden from assistive technology, and is not a misleading interactive button. There are no fabricated social accounts, subscription features, testimonials or portraits.

## Typography contract

Use the bundled Plus Jakarta Sans throughout. These roles also apply inside the expanded form.

| Role | Desktop | Phone | Weight | Line height |
| --- | --- | --- | --- | --- |
| Shared section h2 | 24px | 22px | 500 | 1.35 |
| Dhiraj identity h3 | 16px | 16px | 600 | 1.45 |
| Body, navigation, email, fields, labels, status and controls | 14px | 14px | 400 or 600 | 1.55 |

Use rem values so visitor text enlargement works. Do not enlarge supporting content to solve spacing. Ordinary words wrap at word boundaries; only the literal email may break anywhere. Do not insert arbitrary manual line breaks. Preserve the shared heading frame/highlight and centered title axis.

## Material and color

Use the existing editorial variables. The left panel is stable plum with a restrained 18% coral mix at its corner. Pale text stays legible on the darkest stable base. The right panel mixes the established paper with honey and blush; it has no white canvas. A local fine-grain SVG adds material at 0.045 opacity in light mode and 0.035 in dark mode. Bright parts of gradients do not sit behind small light copy. All decorative layers ignore pointer events.

Panel edges are subtle decorative boundaries. Input and textarea boundaries use a separate 62% accent/paper mix. Calculated field-border contrast is 3.64:1 light and 4.51:1 dark against the field itself; 3.41:1 and 3.95:1 against the adjacent disclosure surface. These calculations exclude texture.

The icon uses simple vector envelope geometry with controlled bevel and shadow. Do not replace it with an invented app logo or unrelated generated illustration.

## Responsive behavior

The composition stacks below a 760px viewport. It also stacks below a 38rem content container, allowing enlarged text to trigger a wider reading arrangement. The utility navigation becomes one column below a 12rem utility container. Phone form fields stack below 480px. There are no fixed content heights: panels use minimum heights, the open disclosure grows normally and the textarea can resize vertically.

Keep a clear area around the protruding badge. Controls have at least a 44px CSS target and the disclosure summary has a 48px minimum. Focus outlines remain visible outside rounded containers. Reduced-motion mode removes the disclosure-chevron transition. Forced-colors mode removes decorative grain and uses system colors.

## Contact behavior

The existing contact identity and destinations are preserved. The form prepares a draft in the visitor’s email application; it does not send a server message. Existing input validation, maximum lengths (100/140/200/5000), draft copy fallback, status and cleanup behavior remain unchanged.

While the form fieldset is disabled, Copy email and Write a note are hidden. Initialization enables them after their handlers are installed. Without JavaScript, the literal mailto link and the existing noscript instruction remain available. The original assembled-message clipboard fallback is preserved; the redesign does not claim to have delivered an email.

## Verification and maintenance

See `docs/contact-redesign/browser-qa.json` for actual Chromium viewport evidence and limitations, and `native-file-check.json` for original production-file hashes. The React package compares the full parsed page outside `#contact` against version 27 and compares the full current native/React body plus exact asset/style hashes. The existing 11 behavior/hydration tests cover draft construction, validation, clipboard fallback and page interactions.

Keep all new CSS scoped to `#contact`. Place `contact-editorial.css` after `recommendations-editorial.css`. Mirror `contact.js` to the React renderer and stylesheet when this section changes.

# Contact redesign — lead 1

## Completion and evidence

Six fresh child reviewers completed six distinct reviews. Each reviewer was launched with `fork_turns: none`, instructed to inspect the supplied image with `view_image`, and explicitly confirmed viewing it. At most two children were active simultaneously. Two existing reviewers then provided short refinement notes; these were follow-ups, not additional reviewers.

The lead also viewed the reference and read the refreshed native source after root confirmed published version 27, baseline commit `f2573a7b152b91d1b6de5414a778155d87d07879`. This report is the lead's only file edit. No application files, browser sessions, or viewport tests were undertaken by this lead or requested from its children.

- Reference: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-160337).png`.
- Native source read: `build.mjs`, `content.js`, `section-headings.js`, `dist/app.js`, `dist/style.css`, and `dist/editorial.css`.
- Applicable guidance read: portfolio-editorial-consistency and its editorial token reference.
- Scope: only `#contact`; the existing footer and other sections remain outside this recommendation's editing boundary.

## Recommended composition

Use the reference's architectural relationship: a roughly one-third brand card beside a roughly two-thirds utility/contact card, equal top edges, a narrow gutter, a faint wordmark beneath their lower edge, and one dimensional badge at the upper-right corner.

Start with a 1:2 grid, 16px gutter, 24px desktop panel padding, and approximately 18–20px corners. A centered contact composition around the site's existing wider inner rail will express the reference more faithfully than squeezing two cards into the current 600px reading width. Any width override must remain scoped to `#contact`. Treat 335px as an image measurement and an optional collapsed-state minimum; the live form needs natural vertical growth. Let the right panel's expanded content determine grid height. Proposed narrow layouts stack the cards, use around 20px internal padding, and retain 16–24px separation; the exact breakpoint requires implementation-time geometry checks.

Keep the shared “Get in touch” h2 and selection highlight above the composition, centered at 24px desktop / 22px phone. Retain its existing introductory sentence. Inside the brand panel, “Dhiraj Mishra” can use the genuine 16px identity-title role; role copy, service summary, labels, links, field text, status, and controls use 14px. Keep Plus Jakarta Sans and the existing semantic type variables. The new decorative wordmark is an image layer, with no readable-UI type role.

Map panel surfaces to existing `--editorial-*` variables. Use poster plum for the brand panel, with a controlled coral light or edge accent; keep reading copy over a reliably contrasting part of the panel. Use warm raised paper for the utility panel, primary/secondary ink for text, and the established plum focus treatment. Preserve the existing dark theme mapping. One fine material treatment is enough.

The right panel should organize real content into a compact upper utility area and the existing email/composer area below. Existing section anchors or the real LinkedIn destination can fill a small utility group if useful. Keep email and Copy email visually adjacent. Give “Write a note” its native disclosure role and enough width for the actual form when expanded. Useful whitespace should come from layout spacing and flexible empty areas, never fixed positioning of form fields.

## Source-grounded content and behavior

| Source evidence | Required preservation or adaptation |
| --- | --- |
| `section-headings.js` defines contact as “Get in touch” through shared `sectionTitle('contact')`. | Preserve the common h2, its ID, and title highlight treatment. |
| `build.mjs` contains the intro “Tell me about your systems and what you need help with. I reply personally.” | Retain the existing intent and wording; do not import the reference's AI sales claim. |
| `content.contact.email` is `dhirajkmishra184@gmail.com`; `.copy-email` reads its `data-email`. | Keep the visible real email link and functioning copy button. Added left-panel email controls can be anchors; do not duplicate handler classes accidentally. |
| `content.contact.linkedin` provides the existing Dhiraj Mishra profile destination. | A genuine LinkedIn control can echo the reference's social row. Do not import Discord, X, GitHub, or other unrelated reference controls. |
| `details.contact-compose` has a “Write a note” summary and `#contact-form`. | Preserve native keyboard disclosure behavior, stable IDs, and the existing form inside it. |
| Form fields are name (required, maxlength 100), company (optional, maxlength 140), email (required, type email, maxlength 200), and message (required, maxlength 5000). | Preserve field names, autocomplete attributes, validation rules, limits, and labels. Name/company may stay paired while space allows and stack when necessary. |
| `dist/app.js` validates the form, composes “Lead-to-Cash conversation” with optional company, opens a `mailto:` draft, updates `#form-status`, and exposes `.copy-message`. | Retain the “Prepare email” action, draft explanation, review-before-send semantics, live status, full-message copy fallback, and reset on input. |
| The fieldset starts disabled until script initialization, and a noscript message points to the email address. | Preserve the script gate and useful email fallback. |
| `site-footer` follows `</main>` and contains LetsAimIt branding, Services/Results, social links, legal details, and Privacy. | Leave the footer intact. The reference's copyright line does not need to be moved or duplicated inside the new contact panel. |

## Resolved design tensions

| Tension | Recommendation |
| --- | --- |
| Reference has a compact subscription box; the portfolio has a multi-field email draft composer. | Translate the action area's location and rhythm while retaining the whole disclosure form and its truthful draft behavior. |
| Reference panels are 335px tall; the expanded form is taller. | Use content-driven height and a minimum only where appropriate. Avoid fixed-height clipping or an absolutely positioned form. |
| A giant brand wordmark appears to conflict with the small live type scale. | Render a low-contrast decorative brand vector, hidden from accessibility APIs. Keep all actual headings, instructions, and controls at approved sizes. |
| A large wordmark needs cropping, while focus outlines and expanded content need space. | Clip an absolutely positioned artwork wrapper only. Keep the interactive stage and disclosure free to grow and show focus rings. |
| The initial badge reviewer suggested LetsAimIt lettering, but root proposes an envelope. | Prefer a precise envelope SVG/CSS badge: the reference's floating dimensional cue transfers without adding a second large brand label. |
| A floating badge can compete with contact details. | Reserve empty corner space. Start around 88–104px desktop with restrained tilt and one soft shadow, then consider 64–68px with reduced tilt on phones. Never overlap text, fields, or focus paths. |
| Source has real footer navigation; reference uses marketing links and legal copy. | Reuse only valid existing destinations in any contact utility group and preserve the separate footer. |

For the wordmark, begin around 4–6% plum opacity against warm paper, centered under the panels, with its upper portion visually tucked behind them. An art width around 105–112% of the contact stage is a useful starting point. Its exact placement and crop must be evaluated with the actual form closed and expanded. Give it `aria-hidden="true"` and `pointer-events: none`. Decorative overflow must stop before the separate footer.

For the badge, use a small envelope shape, warm highlights, a plum/coral surface, approximately −8° to −12° tilt on desktop, and a restrained soft shadow. Give it the same decorative accessibility treatment. Do not add a handwritten caption or make it look like a separate clickable control. Preserve 44px minimum targets on the real actions.

## Reviewer roster

Word counts below use whitespace-separated tokens in the original findings, including their paragraph labels. All six are within the requested 80–120-word range.

| Exact task name | Focus | Words | Completion |
| --- | --- | ---: | --- |
| `/root/contact_lead_1/grid_proportions` | Overall grid proportions | 108 | Completed; actual image viewed |
| `/root/contact_lead_1/brand_panel_geometry` | Left brand panel geometry | 111 | Completed; actual image viewed |
| `/root/contact_lead_1/utility_panel_layout` | Right utility/contact panel layout | 108 | Completed; actual image viewed |
| `/root/contact_lead_1/whitespace_baselines` | Whitespace and baselines | 106 | Completed; actual image viewed |
| `/root/contact_lead_1/background_wordmark` | Background wordmark | 105 | Completed; actual image viewed |
| `/root/contact_lead_1/corner_floating_badge` | Corner floating badge | 100 | Completed; actual image viewed |

## Individual findings

### 1. Overall grid proportions

Task: `/root/contact_lead_1/grid_proportions`

**Observed reference:** I actually viewed the supplied image. Its main composition divides approximately 32% identity panel and 68% utility panel, separated by a 12px gutter across an approximately 855px width. Both panels share a 335px height and aligned edges; the oversized watermark sits beneath the functional grid.

**Concrete adaptation:** Give only #contact a 1:2 desktop grid with a 16px gap, equal-height panels, 24px internal padding, and 20px corners. Translate its surfaces into warm paper and plum/Hushh. Retain bundled Plus Jakarta Sans: h2 24px desktop/22px phone, item headings 16px, body/controls 14px. Preserve contact functionality and footer. Proposed mobile reflow: stack below 720px, allow content-driven heights, and retain 16px spacing.

### 2. Left brand panel geometry

Task: `/root/contact_lead_1/brand_panel_geometry`

**Observed reference:** I actually viewed the image. The left brand card measures approximately 274 × 335 px, with an 18 px radius, 18 px inner padding, and a 12 px gap beside it. Branding sits at the top; substantial empty space separates it from the statement and social controls grouped near the base.

**Concrete adaptation:** Within #contact, use a 1:2 column split, 335 px minimum card height, and 24 px padding. Translate the card into plum/Hushh tones against warm paper. Use Plus Jakarta Sans: h2 24/22 px, item headings 16 px, body/controls 14 px. Proposed mobile behavior: stack full-width with 20 px padding, preserving the bottom grouping, contact actions, and footer.

### 3. Right utility/contact panel layout

Task: `/root/contact_lead_1/utility_panel_layout`

**Observed reference:** I actually viewed the image. The right panel is a broad, pale rectangle with rounded corners. Two compact text columns occupy its upper left, while a smaller action block sits at its lower right; generous central whitespace separates them.

**Concrete adaptation:** Within #contact, use a warm-paper panel with 24px padding, plum text, and restrained Hushh accents. Position existing contact details above a compact group of existing contact actions, preserving their functionality and the footer. Use Plus Jakarta Sans: shared h2 at 24px desktop/22px phone, genuine item headings at 16px, and body/controls at 14px. For phones, propose stacking these groups with 20px gaps and full-width action controls.

### 4. Whitespace and baselines

Task: `/root/contact_lead_1/whitespace_baselines`

**Observed reference:** I actually viewed the supplied image. A narrow identity panel and wider utility panel share top and bottom edges, separated by a tight gutter. Large quiet areas separate upper navigation from lower signup; headings, links, and controls follow consistent left edges.

**Concrete adaptation:** For #contact, propose a 1:2 desktop grid with a 16px gutter, 24px panel padding, and aligned panel bottoms. Group the heading and message with 12–16px gaps; give contact actions a shared left edge and 44px control height. On phones, propose one column with 20px padding and 24px between groups. Preserve existing contact behavior and the footer, with deliberate space between them.

### 5. Background wordmark

Task: `/root/contact_lead_1/background_wordmark`

**Observed reference:** I actually viewed the image. An enormous, extremely pale “Kresna” wordmark occupies the lower canvas; its upper edge slips behind the foreground panels, and its bottom is cropped. Its low contrast keeps navigation and controls visually dominant.

**Concrete adaptation:** Add decorative “LetsAimIt” SVG artwork inside #contact, with `aria-hidden="true"` and `pointer-events:none`. Use pale plum over warm paper, approximately 112% section width, centered and anchored 24px below the section bottom. Layer artwork at `z-index:0` and contact content at `1`; isolate and clip only #contact, preserving the separate footer and existing behaviors. Keep the real heading unchanged. Untested mobile proposal: 145% width with deliberate side cropping.

### 6. Corner floating badge

Task: `/root/contact_lead_1/corner_floating_badge`

**Observed reference:** I actually viewed the image. A glossy blue, rounded square floats across the pale panel’s upper-right corner, rotated counterclockwise, with a soft shadow creating depth. Its white mark dominates a faint handwritten caption.

**Concrete adaptation:** Within #contact only, use a 104px warm-plum badge carrying LetsAimIt lettering, cream highlights, 24px corners, and a restrained shadow. Rotate −12°, position top: −30px/right: 30px, and layer above the card while reserving 120px of clearance from copy and controls. Make this decorative badge aria-hidden and pointer-events: none; preserve visible focus paths. Untested mobile proposal: 68px, −8°, top: −20px/right: 16px, with no horizontal overflow.

## Refinements requested after root's implementation direction

### Background wordmark reviewer

**Restraint note:** In the viewed reference, the giant wordmark reads as faint artwork. Keep the brand SVG decorative and `aria-hidden`, starting around 4–6% plum opacity over paper. Preserve the legible “Get in touch” heading at 24px desktop/22px phone. Clip an absolutely positioned artwork wrapper only, allowing focus outlines and expanding disclosure content to remain visible.

### Corner floating badge reviewer

**Restraint note:** The viewed reference’s tilted square supplies the dimensional cue; a plum-and-coral envelope preserves that effect without inventing a logo. Limit depth to one soft shadow and a subtle highlight. Overlap only the card’s empty corner, keeping text and focus rings clear. Set `pointer-events: none` and `aria-hidden="true"`. Untested mobile proposal: scale to 64–68px and reduce tilt to −6°.

## Implementation verification still required

Root owns implementation and live verification. The remaining concrete checks are the open-form height, long email wrapping, name/company field layout, decoration cropping, focus clearance beneath the badge, light/dark contrast, phone overflow, and preservation of the footer and all non-contact sections. These are identified risks and proposed checks; this report makes no claim that any viewport, theme, keyboard, or submission behavior was tested.


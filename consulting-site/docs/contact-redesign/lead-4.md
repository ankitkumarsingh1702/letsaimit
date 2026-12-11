# Contact reference review — Lead 4

## Scope and method

Six fresh reviewers independently inspected the supplied Pinterest image and the current contact implementation. No more than two child reviewers were active at once. This lead made no application edits and used no browser. These are reference/source reviews, not claims of rendered or interactive test results.

- Reference: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-160337).png`
- Repository: `/workspace/sites/dhiraj-mishra-advisory/.sites-checkout`
- Core sources: `contact.js`, `dist/contact-editorial.css`
- Supporting sources as relevant: `dist/style.css`, `dist/editorial.css`, `dist/app.js`
- Constraints: shared heading size 24px/22px; identity 16px; body, controls, and fields 14px; 1:2 plum identity/warm utility split; existing email, Copy email, and Write a note flow; faint envelope folds instead of giant lettering; no invented newsletter or social destinations; other sections and footer outside scope.

## Exact fresh roster

| Sequence | Canonical reviewer | Distinct focus |
| --- | --- | --- |
| 1 | `/root/contact_lead_4/phone_collapse_order` | Phone collapse and reading order |
| 2 | `/root/contact_lead_4/text_200_wrapping` | 200% text enlargement and wrapping |
| 3 | `/root/contact_lead_4/keyboard_focus_clearance` | Keyboard focus and target clearance |
| 4 | `/root/contact_lead_4/disclosure_expansion_growth` | Disclosure expansion and natural growth |
| 5 | `/root/contact_lead_4/theme_legibility` | Light/dark legibility and contrast |
| 6 | `/root/contact_lead_4/nojs_email_fallback` | No-JS, email fallback, and clipboard failure |

## Original reports

### 1. Phone collapse and reading order

**Reference evidence:** The image shows a desktop split with the identity panel first, navigation above utility content, and an overlapping badge. It provides no phone layout to copy directly.

**Adaptation and risk:** `contact.js` preserves that reading order when the grid collapses below 760px: identity and description, Explore, Connect, email, then Write a note. Below 480px, Name and Company stack, and extra utility padding clears the badge. The 12rem container query stacks navigation for enlarged text; ordinary links wrap at spaces and email can break anywhere. The main phone tradeoff is vertical distance: the 230px identity panel and navigation precede the primary contact actions.

### 2. 200% text enlargement and wrapping

**Reference evidence:** The image uses two compact navigation columns and a short subscription control within the wider panel. Its generous empty space supports the split composition, but the static reference provides no evidence of readability at 200% text enlargement.

**Implementation adaptation/risk:** `contact-editorial.css` allows panel growth through `min-height`, uses shrinkable grid tracks, preserves ordinary word wrapping, and permits the email to break anywhere. The `12rem` container query stacks navigation and paired fields. The remaining risk is the intermediate width where navigation retains two columns plus 65–70px badge clearance: enlarged “Work experience” and “Copy email” need verification immediately above that query threshold. Avoid forcing arbitrary breaks into those ordinary labels.

### 3. Keyboard focus and target clearance

**Observed reference:** The image shows compact navigation rows and small social controls, but no focused state; it cannot establish keyboard visibility or target dimensions. The floating badge occupies unused space above the utility panel.

**Implementation:** The source provides 44px minimum targets, a 48px “Write a note” summary, and 3px focus outlines with 4px clearance. Panels and disclosure do not clip those outlines. Plum-panel links receive a light outline; forced-colors mode uses `Highlight`. Decorative artwork is unfocusable and ignores pointer events. Native disclosure behavior and clipboard fallback focus restoration remain intact. The 12rem container rule stacks navigation when space tightens. No concrete focus or target-clearance defect is evident in this source review.

### 4. Disclosure expansion and natural growth

**Reference evidence:** The image has two rounded, equal-height panels and faint artwork extending underneath. Its compact subscription control does not demonstrate an expanded form, so the reference provides no basis for fixing the contact section’s height.

**Implementation:** `contact.js` keeps the native disclosure and form in document flow. `contact-editorial.css` uses panel `min-height`, with no content height cap or clipping; opening the disclosure, resizing the textarea, or revealing the status/copy fallback can increase section height naturally. The left panel stretches with the desktop grid, while the fold artwork follows the scene’s bottom. Narrow layouts stack the panels and form fields. No concrete expansion or growth defect appears in the inspected source.

### 5. Light/dark legibility and contrast

**Reference evidence:** The supplied image pairs white lettering on saturated blue with dark utility text on pale gray. Its faint background wordmark is decorative; no dark-mode reference is provided.

**Implementation and risk:** The plum panel preserves that contrast relationship, while utility text and placeholders use theme-aware editorial tokens. Token-only calculations, excluding texture, give white brand text approximately **7.91:1 light / 5.31:1 dark** against the brightest gradient endpoint; muted utility text is comfortably stronger. The real weakness is field definition: `--contact-edge` produces only **1.29–1.55:1** against adjacent form surfaces. Strengthen input/textarea borders independently of decorative panel edges. The faint envelope silhouette can remain subtle because it conveys no required information.

### 6. No-JS, email fallback, and clipboard failure

**Observed reference:** The image places a compact input/action area at the lower right of the larger light panel. It establishes visual placement, but provides no evidence of clipboard or fallback behavior.

**Implementation and risks:** The direct `mailto` link and `<noscript>` instruction preserve email access. The fieldset starts disabled and is enabled after its submit handler attaches. Clipboard failure triggers `execCommand`, restores focus, and reports recovery guidance. Two gaps remain: “Copy email” stays visible but inert without JavaScript; failed “Copy the full message” tells users to select their note, although the assembled name/company/email draft is never displayed. Hide the copy control until initialization and expose a selectable full draft when copying fails.

## Lead synthesis

The reference supports the split panels, compact utility groups, overlapping emblem, and subdued decorative artwork. Its static desktop image does not establish phone behavior, enlarged text, focus visibility, disclosure growth, dark mode, or recovery behavior; those need to be judged against the actual source and targeted verification.

The inspected source preserves the identity-to-contact reading order, provides adequate minimum target heights and explicit focus styles, and leaves the form in normal document flow with no height cap. These choices support the requested adaptation while respecting the existing typography and contact functionality.

The six reviews produced three concrete improvement candidates and one targeted verification item:

1. **Field boundary contrast:** the theme reviewer reports approximately 1.29–1.55:1 for the shared decorative edge against form surfaces. Give input and textarea boundaries their own stronger token; keep panel decoration subtle. The reported values are token calculations excluding texture, not rendered measurements.
2. **No-JS Copy email:** the visible control currently lacks behavior without JavaScript. Initialize its visibility with its handler so the direct email link and existing no-script instruction remain the usable path.
3. **Clipboard recovery:** when both clipboard methods fail, offer a selectable version of the complete assembled draft. The current recovery instruction refers to note text without exposing the complete combined message.
4. **Intermediate enlarged-text width:** verify ordinary labels immediately above the 12rem utility-container threshold while badge clearance still consumes horizontal space. This is an unconfirmed layout risk, not a demonstrated overflow. Preserve word boundaries for ordinary labels and unrestricted breaking for the email address.

The longer mobile path through identity and navigation is a composition tradeoff, not an established defect. The source reviews found no concrete focus-clipping or disclosure-growth defect. All actionable findings were sent to the root agent promptly. The six original reports above are retained without rewriting their claims.

## Phase status

All six fresh reference reviewers completed. The root subsequently authorized the separate phase of 26 distinct focused quality reviewers, which is now complete; see [the quality synthesis](quality/synthesis.md) and [exact quality roster](quality/roster.json). No application or footer changes were made by this lead.

# Reference 06: Semantics and interaction translation

Analyst: `/root/services_lead_1_document/semantics_06`

Sources inspected: `upload/image(20261211-090631).png`, the supplied `upload/husshdesignguideline(2).txt`, and the newly available `portfolio-editorial-consistency` skill. This is a read-only reference analysis. No app source, live page, browser, or web content was inspected, so actual portfolio behavior remains unverified.

Exact skill source: `/home/agent/.codex/skills/remote-skills/portfolio-editorial-consistency/SKILL.md`, read through the skill resource `skill://codex-home-skills/home/agent/.codex/skills/remote-skills/portfolio-editorial-consistency/SKILL.md`. Its role table supplies the 500/600 weight guidance, and its “Preserve useful interaction” section supplies the native-disclosure and one-open-category preservation guidance. These are supplied source constraints, not findings from inspected app code. No app evidence was gathered for current weights or disclosure behavior.

## Observed in the image

- The file name `Research_Plan.docx` and document icon identify an editing context. The raised file tab belongs to that context; it is not simply an ornamental card label.
- The toolbar contains familiar editing affordances: undo/redo arrows, an Arial setting, a 14 pt setting, paragraph alignment, bold, italic, underline, and an Edit label with a pencil. This is a static image, so the controls' operability is not observable.
- Several phrases have pink backgrounds and strike-through lines, while replacement phrases appear on pale green backgrounds. Their placement and differing marks suggest tracked editing. Both color and text decoration contribute to that meaning.
- The floating foreground panel contains an instruction fragment and a visible caret. It looks like a prompt field being edited, rather than a caption or service description.
- Its plus sign suggests an add or attach action; its circular arrow suggests reset or retry; its dark upward-arrow circle suggests submission. The exact behavior cannot be established from the image.
- The dark submission circle is the strongest control. The two pale secondary controls have lower visual priority. Their shared baseline and spacing make their relationship legible.
- Overlap gives the prompt immediate visual priority, while the document remains the context for the action. This relationship is the transferable compositional idea.

## Proposed translation into Services and the header

### Transfer semantic hierarchy, not editor chrome

Keep one centered Services group with one clear merged `h2`, then the three named service categories. Each visual should explain a relationship from the approved capability copy. A warm sheet, a quiet divider, a single raised layer, and a meaningful local highlight can express focus and clarity without presenting a word processor.

Do not copy the filename, editing toolbar, text caret, plus, reset, submission arrow, strike-through marks, or green/red revision styling into service artwork. Those elements imply actions or correction states. Their presence would make static consulting illustrations look editable or unfinished. The reference does not justify adding a new prompt, assistant, upload control, or application feature.

| Category | Proposed semantic visual | Rule for meaningful labels |
| --- | --- | --- |
| Strategy | A small choice or priority structure with one emphasis that makes its relationship clear | Choose two or three short terms from the retained strategy capabilities. Do not invent scores, rankings, promised results, or a proprietary method. |
| Systems | A few connected components with an explicit direction or dependency | Use actual supported system or workflow concepts. Each connector must explain a relationship; avoid decorative networks and unrelated application logos. |
| Transformation | A short sequence or staged change, with a clear reading order | Use the approved transformation activities. A conceptual sequence must not imply a live client project, current completion state, or invented percentage gain. |

These are illustration families, not new service claims. The implementation owner must inspect the actual source before selecting final labels or component details. Preserve all approved capabilities in readable live text even when the artwork summarizes them.

### Honest visual and HTML semantics

- Use a `section` labeled by the single merged `h2`. Keep Strategy, Systems, and Transformation as genuine item headings within it, normally `h3` elements. Preserve the document's established heading order.
- Use live HTML/CSS or small precise SVGs for diagrams that require exact labels and geometry. Do not bake essential capability text into an image.
- If the diagram repeats the nearby live text, treat its redundant visual parts as decorative, with `aria-hidden="true"` and non-focusable SVGs. It should not add a second confusing reading of the same capability list.
- If a diagram adds information, give it a concise accessible name and text description of that relationship. Label it as an illustration so it cannot be mistaken for a real customer dashboard or live project state. Do not hide unique information from assistive technology.
- Keep noninteractive labels visually distinct from controls. Static diagram chips must not have pointer cursors, tab stops, pressed states, or button-like hover lifts. A raised material does not require click behavior.
- Keep arrows within a process diagram clearly connected to the objects they relate. Avoid isolated arrows that resemble navigation or a submit control.

### Preserve useful interaction

The portfolio consistency skill calls for native disclosures when capabilities need expansion, with a short label such as `View details` and a small consistent chevron. Preserve the existing one-open-category behavior if it is present; this analysis has not verified the actual implementation. Do not add interaction merely to imitate the reference.

Use a real `details`/`summary` disclosure or the established equivalent, preserve keyboard activation, and retain a visible focus indicator. Keep supporting and control text at 14px while giving the actionable target at least 44 × 44px. A plus alone is unsuitable here because it hides the action's purpose and is specifically excluded by the user. The three service titles and available detail should remain understandable before interaction.

Use anchors for navigation and buttons for actions. Do not turn an entire service card into a click target if it also contains an independent disclosure or link. Preserve existing header links, destinations, menu behavior, and consulting identity. Give header controls the same 14px type role and the same warm material family; the source's editor controls do not belong in the site navigation.

### Focus, motion, and appearance

Use the supplied plum focus treatment: a visible 3px outline in `#66254F` for light mode and the existing dark-theme accent such as `#F2B6C5` for dark mode, with enough offset to avoid clipping. Preserve essential text, borders, and state cues in forced-colors mode. Accent color should reinforce a label or shape, never be the only way to understand the diagram or disclosure state.

Make the diagrams understandable without animation. The reference gives no evidence of movement, so there is no reason to introduce persistent floating, parallax, autoplay, or scroll-dependent content. If a small existing hover or disclosure transition remains, keep it brief and honor reduced motion. Do not add hover behavior to static art that implies a missing action.

Translate the reference's almost white sheet to warm Hushh surfaces, such as `#FAF6F0` and `#FFFAF4`, with primary ink `#231E20` and muted ink `#574F53`. Place fine texture behind decorative areas, leaving text crisp on opaque backing. Use one restrained overlap per visual and keep it inside its stage on phones.

## Type and scope lock

Retain Plus Jakarta Sans and the approved sizes: one section heading at 24px desktop / 22px phone, item titles at 16px, and all supporting text, visual annotations, navigation, and controls at 14px. The portfolio-specific skill refines the weights to inherited section-heading weight 500 and item-title weight 600. Preserve the actual shared heading rule rather than importing the Hushh guideline's larger scale or a new heavy heading treatment.

Center the composition and heading while keeping reading copy left aligned. Recompose narrow-screen diagrams to retain 14px labels; do not scale the entire artwork down. Keep the work within `#services` and the header. This report authorizes no changes to approved capabilities, other sections, links, product features, or existing behavior.

## Decision for the lead

Borrow the source's relationship between context and focused emphasis. Use honest, precise service illustrations and clear existing controls. The visual polish should come from warm material, alignment, and one quiet layer of depth, while every actionable-looking element has a real, named purpose.


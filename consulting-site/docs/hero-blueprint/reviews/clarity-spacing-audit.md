# Blueprint hero: clarity, spacing and disclosure audit

Date: 13 December 2026, Asia/Kolkata

Orchestrator: `/root/blueprint_clarity_orchestrator`

## Outcome and evidence limits

**All ten newly spawned reviewers completed, with no concrete blocker.** They ran in five waves of two. Each inspected the actual supplied architectural image through `view_image` and read relevant current source. This track made no implementation changes, ran no builds or tests, and performed no browser work. Its only written artifact is this report. Reviewers from prior revisions are not counted.

The current scope is only the headline and complete introduction within `#main > section.hero.reading`. The baseline is public Site v32, commit `a206c8dd6e0fcc932d0f0a6ab5cebfd8747e6caf`. The latest user instruction protects the CTA, portrait, advisor label, all eight main titles and every other section. The supplied product-oriented guideline does not change this consulting identity or expand the scope.

The actual reference inspected was:

`/workspace/scratch/ebccf2f20296/upload/image(20261213-120829).png`

Source reviewed across the track:

- Native `build.mjs`, `dist/index.html`, `dist/services/index.html`, `dist/hero-editorial.css` and `dist/section-headings.css`.
- Native `docs/design-guidelines/hero-blueprint.md` and `docs/hero-blueprint/baseline-v32/`.
- React `src/components/Hero.jsx` and `docs/scoped-revision-check.json`.
- Root-supplied `docs/hero-blueprint/browser-layout.json`, clearly distinguished from the reviewers' own source/reference findings.

No participant in this track claims user testing, screen-reader testing, responsive browser execution, physical-device coverage or an accepted screenshot. The root's screenshot capture timed out; geometry measurements are not visual screenshot acceptance.

## Exact roster

| Wave | Canonical reviewer | Focus | Result |
| --- | --- | --- | --- |
| 1 | `/root/blueprint_clarity_orchestrator/first_visit_clarity` | Person, audience and work on first visit | Pass |
| 1 | `/root/blueprint_clarity_orchestrator/word_economy` | Exact copy and every word's purpose | Pass |
| 2 | `/root/blueprint_clarity_orchestrator/offer_understanding` | Consulting offer versus an invoicing product | Pass |
| 2 | `/root/blueprint_clarity_orchestrator/labels_reading_order` | Labels, one h1 and source reading order | Pass |
| 3 | `/root/blueprint_clarity_orchestrator/headline_intro_proximity` | Compact vertical grouping | Pass |
| 3 | `/root/blueprint_clarity_orchestrator/phone_whitespace` | Phone space and enlarged-text flow | Pass |
| 4 | `/root/blueprint_clarity_orchestrator/balanced_intro_lines` | Paragraph wrapping and shared edge | Pass |
| 4 | `/root/blueprint_clarity_orchestrator/protected_neighboring_sections` | Scope preservation and style containment | Pass |
| 5 | `/root/blueprint_clarity_orchestrator/essential_visibility` | Immediate reading and JavaScript independence | Pass |
| 5 | `/root/blueprint_clarity_orchestrator/disclosure_scope` | Whether any disclosure change is necessary | Pass |

## Findings by reviewer

### 1. First-visit clarity

“Independent advisor” establishes the service relationship. “I’m Dhiraj. I help software companies…” names both the person and the intended clients, so understanding the offer does not depend on knowing LetsAimIt beforehand. “Pricing, sales quotes and billing” makes the work concrete and explains the broader lead-to-payment promise without acronyms or invented outcomes. The complete paragraph stays attached to the headline, and the existing next steps remain clear. No extra explanatory sentence is justified.

### 2. Word economy

The reviewer compared normalized native text against the v32 snapshot and found both approved blocks unchanged. The headline describes the journey; the introduction identifies the advisor, audience and three connected business activities. All three visual tiers remain one h1 with literal whitespace. Empty decorative pseudo-elements introduce no extra tagline, duplicate accessible wording, measurement label or reference branding. Keep the exact words and punctuation.

### 3. Offer understanding

The combined role label and first-person introduction make this an independent consulting offer. The large “invoice.” word does not need to communicate the entire service by itself. The audience and business activities immediately explain its context. The implementation borrows the reference's dominant-word hierarchy without importing property branding, skyline or slogan. No broader copy change or CTA rewrite is required.

### 4. Labels and reading order

Current and baseline Home each contain one h1 with ID `hero-title` and normalized text “From first lead to paid invoice.” The full introduction follows directly in source order inside the same wrapper. The advisor label remains separate; the protected Let’s talk and Services links retain their wording, destinations and order. Decorative rules have empty content and no pointer interaction. These are source-semantic findings, not a live assistive-technology test.

### 5. Headline/introduction proximity

The setup tiers and focal word share one grid and left edge, with 6px desktop / 5px phone row gaps. The full paragraph follows inside that wrapper, with a 20px desktop / 18px phone margin and a short drafting separator. There is no fixed text height, minimum viewport spacer, separate text card or reserved artwork column. In the root's measurements, all tiers and the introduction share the same x-coordinate. The normal phone copy group is approximately 271px high and the desktop group approximately 276px high. No additional spacing change is warranted.

### 6. Phone whitespace

The intrinsic-width text wrapper is centered and bounded, with retained 24px phone side margins. The intro grows naturally and the decoration does not reserve layout space. Root reports show approximately 202.27px copy width at normal 320px and 390px, with four complete intro lines and no horizontal overflow. At 200% root text on 320px, the paragraph expands and the protected CTA follows by approximately 18px without overlap. Narrow-phone drafting extensions shorten symmetrically. Retain this flow rather than adding a new two-column arrangement or fixed-height container.

### 7. Balanced introduction lines

The paragraph retains normal sentence case, weight 400, 1.55 leading and the full approved wording. Root measurements show 16px text with 24.8px leading in normal-size cases. At 320px and 390px the lines are “I’m Dhiraj. I help” / “software companies” / “connect pricing, sales” / “quotes and billing.” At 560px and 561px it uses three lines; at actual 767px and 1280px it uses two. No normal-size case ends with a lone word. At 200% root text, single-word lines including “billing.” are a natural enlargement exception; preserve reading size and reflow instead of forcing an unbreakable ending.

### 8. Protected neighboring sections

The reviewer independently compared normalized DOM after removing only the headline, introduction and new wrapper: all remaining native Home body markup matches v32. The complete native Services HTML and shared title stylesheet are byte-identical to their v32 snapshots. Portrait, advisor-label and CTA markup remain exact, and a PostCSS comparison confirms every CTA rule, declaration and media context. New selectors match only elements within this hero, with no corresponding instances on Services. No scope leak or protected-section change was found.

### 9. Essential visibility

The entire headline and explanation exist directly in generated native HTML and the React component. No tap, disclosure, JavaScript or image description is required to read the offer. The textured focal word remains selectable HTML, with a solid accent fallback when text clipping is unsupported. Source safeguards remove decoration and restore system text fill in forced colors; the track did not render that mode. Root's 390px dark, scripts-disabled case records the complete three-tier headline and four-line paragraph, loaded local font and zero overflow. Services retains nine names, 27 bullets and zero service disclosures.

### 10. Disclosure necessity and scope

The hero contains no `details` or `summary`; it needs no disclosure. Static inspection confirms all core Services content remains open and the whole Services page is byte-identical to v32. All 11 career entries expose their dates, company, role and destination outside their optional “More about” disclosure. Direct email and LinkedIn links remain outside the optional contact composer, and all six revenue-note disclosures retain `open`. All 19 Home `details` elements match v32 exactly. Neither collapsing hero content nor unfolding protected sections is justified by this revision.

## Root browser evidence, separately attributed

The orchestrator read the nine records saved by the root in `docs/hero-blueprint/browser-layout.json`. These are rendered Range/geometry measurements from an authored iframe using actual production HTML/CSS. They are not independent runs by these reviewers.

- Actual widths recorded: 320, 390, 560, 561, 767 and 1280px. The tablet harness setting was 768px, with 767px actual width.
- All nine cases record the local font loaded and zero horizontal page overflow.
- The copy-center offset is zero or approximately −0.0098px, and each headline tier and intro share an internal left edge.
- Normal 320/390px uses 20px setup tiers, 48px focal text and a 16px introduction. Normal desktop uses 24px setup tiers, 80px focal text and a 16px introduction.
- Recorded cases include desktop dark appearance, 390px dark with scripts disabled, and 320px dark at 200% root text.
- Enlargement uses a 32px root font rather than browser zoom. It allows the focal word to break into two lines and the paragraph to grow. No claim of universal orphan avoidance at enlarged text is made.

## Synthesis

Retain the current implementation and exact copy. The full hero explains who Dhiraj is, whom he helps and which business activities he connects. The reference's hierarchy is expressed through one dominant word, a shared internal edge and open drafting texture; the introduction remains ordinary readable prose. Source and the root's supplied measurements support compact spacing and natural reflow. No additional words, disclosure, CTA change, broader typography change or neighboring-section adjustment is justified.

Counts for this track: **10 new reviewers + 1 new orchestrator**. All ten image inspections and final reports were received. No source edits or additional agents were created by this track.

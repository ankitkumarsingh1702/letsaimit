# Hero CTA pair design review

Scope: `#main > section.hero.reading > div.hero-actions` only. The implementation owner is `/root`; this design lead and its specialists perform read-only reference and implementation reviews.

## Direction

- Replace the current three visible items with exactly two native anchor CTAs, in one horizontal row on phone and desktop.
- Use **Let’s talk** (`#contact`) and **Services** (`#services`) consistently across breakpoints. Short labels preserve the existing Plus Jakarta Sans 14 px / 500 role with room for an arrow bay on a 320 px phone.
- Reproduce the supplied reference’s outer capsule track, raised inset label capsule, and distinct right arrow bay. Use the existing blue palette and restrained paper grain, with a blue primary and pale secondary.
- At 320 px, existing gutters leave 280 px. An 8 px gap allows two 136 px tracks. Prefer 44–48 px height, 3–4 px inset, and 26–28 px arrow bay; avoid scaling type below 14 px.
- Remove the hero location note; Bengaluru remains elsewhere in the existing page. Do not change any content or styling beyond this hero action group.

## Specialist record

All specialists viewed `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-172753).png` before advising. Exactly **15 child specialists completed**: 12 initial reference reviews and 3 final implementation reviews.

| Actual child task | Lens | Outcome |
| --- | --- | --- |
| `/root/cta_pair_design_lead/ref_01_geometry` | Capsule geometry | Viewed reference. Equal two-column grid; 8 px phone gap; retain raised label and separate arrow bay. Suggested 12 px for longer copy, so lead chose shorter copy to retain >=14 px. |
| `/root/cta_pair_design_lead/ref_02_material` | Material and sharpness | Viewed reference. Local shallow inset/highlight and ~2 px / 4 px label shadow; keep arrow bay recessed, grain ~2%, no text shadow or pair-wide glow. |
| `/root/cta_pair_design_lead/ref_03_type` | Typography and copy width | Viewed reference. Prefers Let’s talk / Services at 14–15 px; normal spacing, separate arrow bay, avoid shrinking below 14 px. |
| `/root/cta_pair_design_lead/ref_04_contrast` | Light/dark contrast | Viewed reference. White foreground on light-theme blue; navy foreground on dark-theme pale blue. Give secondary explicit foreground/surface pairing; keep arrows full-opacity and preserve a subtle raised-label edge in dark mode. |
| `/root/cta_pair_design_lead/ref_05_phone320` | 320 px layout | Viewed reference. 280 px row with two 136 px capsules and 8 px gap; retain 14 px type, min-width:0, border-box and nowrap. Proposed 50 px height / 32 px arrow bay remains a tunable variant. |
| `/root/cta_pair_design_lead/ref_06_phone390` | 390 px layout | Viewed reference. 342 px row supports two 166 px capsules with 10 px gap, 48 px height, 4 px inset and 32 px arrow bay. Lead rejected changing 320 px page gutters; existing 20 px margins remain. |
| `/root/cta_pair_design_lead/ref_07_desktop` | Desktop composition | Viewed reference. Center ~420 px row with equal dimensions, ~54–56 px height and 12 px gap; color establishes hierarchy and shadows remain restrained. |
| `/root/cta_pair_design_lead/ref_08_labelclarity` | Copy clarity | Viewed reference. Confirmed Let’s talk / Services. Discuss work can imply employment; View contributes little clarity at a width cost. Preserve consistent labels across breakpoints. |
| `/root/cta_pair_design_lead/ref_09_arrowgeometry` | Arrow geometry | Viewed reference. Center a crisp horizontal SVG with ~2 px stroke in a fixed matching bay; mobile mark ~18 × 10 px. No divider or separate circular arrow button. Bay widths remain tunable to the short labels. |
| `/root/cta_pair_design_lead/ref_10_interaction` | Pointer/touch interaction | Viewed reference. Each complete capsule is one native anchor; decorative SVG is aria-hidden and not focusable. Keep >=44 px hit height, subtle fine-pointer hover/press, and reduced-motion support. |
| `/root/cta_pair_design_lead/ref_11_focus` | Keyboard/focus | Viewed reference. Put focus outline around the full capsule, retain system-color outline in forced colors, and keep exactly two tab stops in the visible order. Ensure surrounding overflow does not clip outlines. |
| `/root/cta_pair_design_lead/ref_12_scope` | Scope and legacy rules | Viewed reference and source. Remove only hero location note; keep global styles, page gutters and surrounding content. Replace old wrap/column, 13rem minimum, 15rem mobile width, text-link underline and theme/state overrides inside the target. |

## Synthesis and decisions

The 12 initial reference reviews are complete. Short copy and the reference construction are consistent across all relevant lenses. Numeric geometry recommendations ranged from 44–50 px phone height and 26–34 px arrow bays; those are advisory ranges, with the final rendered fit deciding. The root confirmed the existing 14 px / 500 type role should remain. The lead rejected a suggested page-gutter change and any 12 px type fallback.

For enlarged text, the root plans to let the decorative arrow bay collapse while keeping the full capsule interactive and its label visible. Final review should check that the SVG also hides or clips when the bay reaches zero and cannot overlap the label.

## Implementation evidence and review limits

Implementation-ready source was provided on 2026-12-10. The design lead inspected the current `build.mjs`, `dist/style.css`, `docs/cta-pair-verification.json`, and `/workspace/scratch/6d3c6cdd8a31/cta-pair-scope-check.json` read-only.

**No rendered implementation screenshot was available to this design team.** The local CUA screenshot attempt timed out. All final review conclusions are based on source inspection and the root's recorded browser results, not direct visual inspection of the implementation. The supplied reference image was viewed directly by each reviewer. The root retains final optical review of public desktop and phone captures after publication.

Recorded root evidence reports:

- Normal 14 px / 500 type at requested widths 320, 360, 390, 430, 560, 561, 768 and 1440: exactly two anchors, same row, single-line labels, text fitting within the hero, and no document horizontal overflow.
- The browser frames reserved roughly 19 px for a scrollbar. The narrowest 320 px requested frame had 301 px client width, two approximately 126.6 × 48.5 px capsules, and a 20.1 px arrow bay. This is narrower than the nominal 136 px design budget for a scrollbar-free 320 px viewport.
- Desktop capsules measured approximately 194 × 54.5 px, with a 38 px arrow bay. At 390 and 1440, dark theme checks passed.
- At 200% text size, the pair remains in one row and contained. At 320, Let’s talk wraps inside its capsule and the decorative arrow bay collapses; at 390, both labels remain single-line. The unchanged hero title has preexisting overflow at this enlargement.
- Both destinations exist; native keyboard activation of the primary, pointer activation of the secondary, and the two-anchor tab order passed. Focus outlines were present in computed styles. Decorative arrow content is hidden from the accessibility tree.
- Scope evidence reports unchanged markup/styles outside the action group, unchanged JavaScript, and no image/font changes. Root reports the React export build, markup and asset parity, and six existing tests passed.

## Final specialist reviews

| Actual child task | Lens | Outcome |
| --- | --- | --- |
| `/root/cta_pair_design_lead/final_13_visualcomposition` | Source-based composition | Viewed reference and reviewed source/evidence. No source-level blocker. Track, raised label, arrow bay, equal row and primary/secondary hierarchy are present. Public captures must confirm the compact relief and ~20 px narrowest arrow bay remain optically clear. No implementation pixels were inspected. |
| `/root/cta_pair_design_lead/final_14_responsiverisk` | Responsive risk | Viewed reference and reviewed source/evidence. No material responsive blocker. Two grid columns and recorded normal-size measurements support one-row, single-line behavior; 200% at 320 remains a contained row with an internal label wrap. No implementation pixels were inspected. |
| `/root/cta_pair_design_lead/final_15_brandconsistency` | Brand and scope | Viewed reference and reviewed source/evidence. Existing font, 14 px / 500 type role, blue theme tokens, paper grain, native destinations and scoped change are preserved; no emoji or surrounding panel. No material brand/scope blocker. No implementation pixels were inspected. |

## Final assessment

**All 15 specialists have completed. No concrete source-level, responsive, brand or scope blocker was identified, and this team requests no implementation changes.** Source structure follows the supplied reference and the recorded runtime checks support the requested two-CTA horizontal row at normal text size across the tested phone and desktop widths.

Final optical acceptance remains with the root's public desktop/phone capture review because this team did not receive implementation pixels. That review should confirm the raised label remains distinct, especially beside the approximately 20 px arrow bay in the narrowest recorded frame. The 200% text-size behavior and preexisting surrounding hero overflow are documented above; they must not be misrepresented as single-line label behavior at every enlargement.

No source edits, browser use, or deployment actions were performed by the design lead or any of its 15 child specialists. The only file written by this team is this report.

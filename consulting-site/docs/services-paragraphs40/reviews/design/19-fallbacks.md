# Fallbacks and selectable text

Inspected the supplied reference image, candidate, brief, baseline renderer/CSS, and shared reduced-motion, selection, and print rules. The reference’s pastel rectangles emphasize actual words; the words must remain meaningful when their fills disappear. Preserve all nine paragraphs as ordinary selectable DOM text, with service names at weight 600. Do not overlay highlights or insert decorative words through pseudo-elements.

Minimal additions below assume `.service-name` on highlighted text and `.service-paragraph` on each paragraph’s block wrapper, including the first row containing its inline category heading:

```css
#services :is(p, .category-title, .service-name) { user-select: text; }
@media (forced-colors: active) {
  #services { --editorial-ink: CanvasText; }
  #services .service-name { background: transparent; forced-color-adjust: auto; }
  #services ::selection { background: Highlight; color: HighlightText; }
}
@media print {
  #services { --editorial-ink: #000; }
  #services .service-name { background: transparent; }
  #services .service-paragraph { break-inside: avoid; orphans: 3; widows: 3; }
}
```

Existing shared CSS already removes animations/transitions and smooth scrolling for reduced motion; this static section needs no additional animation rule. Existing print styling supplies white paper. Keep article groups breakable so three paragraphs cannot force unnecessary blank pages. Never impose fixed heights or clipped overflow.

Unresolved verification: actual forced-colors rendering, dark-theme print pagination, and cross-highlight drag selection need browser checks after hooks exist. This review performed source inspection, not those browser tests.

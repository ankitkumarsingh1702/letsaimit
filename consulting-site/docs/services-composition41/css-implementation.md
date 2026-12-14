# Services v41 CSS implementation

Updated only the native production stylesheet `dist/services-editorial.css`, using the documented renderer classes. No builds, git operations, browser actions, or other production edits were performed.

## Geometry and hierarchy

The section uses `[data-page="services"] #main > #services.service-editorial` for its width and placement, so later `pages.css` rules cannot restore the old 760px section or constrained max-width. Its width is `min(1120px, calc(100vw - 64px))`, `max-width: none`, and its center follows the paper/main axis through `left: 50%` and `translateX(-50%)`.

Each category is a separate block heading at 16px, weight 600, and 24px line height, with 16px below it. Adjacent articles have 20px margin plus 20px padding around a fine rule. Prose uses `min(84%, 840px)`, 14px type, 1.7 leading, natural balanced wrapping, and 12px paragraph gaps. The existing page heading is untouched.

At widths up to 560px, the section resets its offset and transform, uses automatic width with 16px outside margins, and the prose uses the entire available section width. Body text returns to 12px, and the category's lower gap becomes 14px. No paragraphs or captions have fixed heights.

## Reference composition

Top annotation figures sit at opposite sides; the third sits at the lower right. Figures use `min(24%, 220px)` desktop widths and 44% phone widths. Captions remain 12px, weight 600, and wrap normally; the containers grow to the tallest caption. SVGs retain their aspect ratio and have no enclosing card styling.

Dedicated 44px desktop/32px phone graphic rows hold dashed elbow leaders and centered Plus Jakarta Sans quote marks. These rows occur outside the text and annotation rows. No leaders are absolutely positioned over paragraphs or captions. Following Spacing02's enlarged-text review, the decorative quote size is fixed at 48px/40px; essential headings, body copy and captions retain rem sizing and can grow normally.

The first, second and third service positions consistently receive honey, orchid and blush tokens within every group. Inline highlight fills and broad SVG fills share `--service-tone`; schematic strokes use the existing theme-aware accent colors. Baselines and leaders use the existing rule token, captions use full-opacity muted ink, and body text uses full-opacity editorial ink. SVG class names were coordinated with renderer01.

Forced-colors mode hides duplicate decorative graphics and preserves CanvasText copy and category rules. Print removes decorative rows, resets the breakout, and keeps readable black text with paragraph break protection. No motion was added.

Spacing02's static phone width and caption-flow audit passed; its quote enlargement concern was corrected as described above. Root should perform the contracted live viewport, text enlargement, native/React parity, and screenshot checks after assembling the renderer and CSS.

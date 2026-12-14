# DRAFT creativity03 — metric/logo layout

Actually viewed the supplied reference image and read the complete guideline, current `results.js`, current `dist/results-editorial.css` (including a fresh reread after the positioning update), and the Results markup in `dist/services/index.html`.

Source assessment, without a current render: the reference’s upper-left value → company → qualifier hierarchy is represented correctly by grid rows 1–3. The upper-right authentic-logo asset crosses the colored frame/inset boundary. Absolute positioning preserves the complete metric width; long values receive meaningful span breaks without shrinking the fixed 24px type. Retain this solution.

Highest-value remaining improvement: synchronize the phone logo footprint with the existing single-column breakpoint. Currently `72px × 40px` applies only through 560px; 561–767px retains the desktop `80px × 44px` footprint despite remaining single-column. Move only the logo-tile override (`top:-25px; right:14px; width:72px; height:40px`) into a separate `@media (max-width:767px)` rule. Keep other 560px rules as written.

No observed collision claim: browser rendering and authentic asset legibility still require root’s visual review.

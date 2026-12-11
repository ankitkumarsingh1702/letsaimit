# Desktop centering review

PASS by source inspection, not live pixel measurement. The centered parent plus `left:50%`, `translateX(-50%)`, and zero inline margins puts the rail midpoint at the viewport midpoint. Width is `min(1160px,100vw−80px)`; mobile uses `100vw−48px`. Heading and 34rem intro remain symmetric.

At a 16px root, six columns appear above 1215px viewport width; each measures 170–174px with 20px gaps and symmetric 8px padding. Even notes receive exactly 5rem stagger. Container thresholds 1135/650/480px yield 3/2/1 columns; six items fill every row, maintaining horizontal centering. At 560px, the gutter change introduces a 32px width discontinuity, without a column-count change.

All CSS selectors target `#leaks`; root `revenue-notes.js` only exports revenue markup. No Work Experience selector or mutation is introduced.

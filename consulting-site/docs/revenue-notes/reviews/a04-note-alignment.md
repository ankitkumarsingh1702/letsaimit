# #leaks alignment audit

- Preserve the intentional stagger: six-column even cards +5rem; three-column middle cards +2.5rem; two-column even cards +1.5rem; single-column offsets clear.
- Titles and descriptions share note padding and remain unrotated. **Fix:** `min-block-size:2.7em` reserves only two title lines; longer headings can take three at six columns, moving description starts. Use a consistent three-line heading minimum there.
- Ordinals anchor to each note at top −17px/left 7px; 44px corner icons anchor bottom 1px/right −1px.
- DOM order stays 01–06 across 6/3/2/1 columns. Independent unnamed `<details>` plus `align-items:start` prevents neighbor stretching.
- 1rem/.875rem supplies 16/14px at a 16px root. Section width/50% translation expresses centering; these files rely on inherited positioning.

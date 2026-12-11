# Reader 16 — Phone layout

Observed: At 320px, the reading rail is 280px; existing Personio metrics remain two-column and outcome headings prohibit wrapping. The ambient reference keeps illumination outside focused content.

Proposed: Stack all eight metric/label pairs within five visible company rows. Preserve 20–24px gutters; let “3 days → <1 hr,” “$4.2B AOV,” and qualifiers wrap naturally. Use `min-width:0`, automatic heights, 44px disclosure targets and no clipping. Keep Personio qualifiers beside their values, six result anchors visible, and Personio article/h3 anchors. Retain six narratives, 2026 context and five bullets. Use Plus Jakarta Sans: 22px h2, 16px headings/values, 14px supporting copy; exact Hushh tokens over inherited texture, without white enclosure.

Evidence: viewed `ambient-light-reference.png`; `supplied-hushh-guideline.txt` §§2–3,6; `build.mjs:115–123`; `content.js:170–225`; `style.css:15–16,44–67`; implementation plan.

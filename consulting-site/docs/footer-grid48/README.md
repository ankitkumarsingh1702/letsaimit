# Footer grid correction after v47

The user approved the footer design and requested a grid alignment correction only. The source baseline is public v47, commit c99654acd559ed6241764b2a84a9b661759f37bf.

Home now places its outer footer on the existing 960px page frame. Its sheet shares Contact’s external 820px desktop rail, with the existing 40px desktop / 24px phone inset when the viewport is narrower. Services keeps the 1152px stage aligned to Results and How I work. Percentage-based sheet widths become bounded, fixed gutters. All four desktop tracks have equal width; smaller containers retain the existing two-column or enlarged-text single-column reflow. Brand, groups and copyright share the same inner edges.

Only footer-scoped CSS changed in production. Existing markup, source copy, links, JavaScript, image assets, typography, colors, texture, notched sheet, Privacy and theme behavior are byte-identical to v47. The Home override is screen-only so the approved print fallback remains intact.

## Verification

16 actual Cloud Chrome layout cases passed. Home widths: 320, 390, 800, 1440 at 16px root in light and dark. Services widths: 320 and 1440 at 16px root in both themes. Home widths 320 and 1440 at 32px root in both themes. The report measures page and Contact edges, common internal edges and track equality, as well as the existing content, typography, control and overflow checks.

See grid-report.json for raw browser measurements and verification-summary.json for exact deltas and limitations. Two actual independent reviewers evaluated source and evidence. Preview screenshot capture failed, and is not counted as visual evidence. Prior v47 screenshots and tests remain historical; they are not claimed as v48 tests.

The original v47 scope script is archived in the React export. The active script permits only an explicit Home ancestor before its mandatory footer-root selector. It still rejects escaping selectors and preserves all prior scope checks. Temporary browser QA files are removed from production output.

## Published verification

Site v48 published successfully at the existing public URL. The published Home frame is960px, its sheet820px and the four grid tracks175px each. Services outer frame matches How I work at1152px, with four210px tracks. Public Home desktop screenshot was successfully captured and visually inspected after publication. The earlier local-preview screenshot failure does not apply to this successful public capture. See public-verification.json and screenshots/public-home-grid.jpg.

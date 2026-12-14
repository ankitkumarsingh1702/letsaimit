# Review 12: Shared font consistency

**Low, resolved — shared footer metadata.**

`page-chrome.js` shares navigation/footer markup across routes. `dist/section-headings.css` unifies section H1/H2 family, weight, leading, and size; `dist/style.css:2,15` supplies 24px desktop/22px phone headings. `dist/pages.css` gives both page-navigation links 14px/600; route-qualified selectors change layout, not typography.

At inspection, shared footer legal/privacy text retained 13px (`dist/style.css:11,15`), below the 14px metadata role. Root added `.875rem` overrides to the shared footer rules in `dist/pages.css` and mirrored React. Legacy 18px/16px defaults are not a demonstrated issue: active section scopes supply the approved 16px/14px roles.

Hero and wordmark display sizes remain intentional separate roles.

**Limit:** specified sources only; no computed-style or rendering verification.

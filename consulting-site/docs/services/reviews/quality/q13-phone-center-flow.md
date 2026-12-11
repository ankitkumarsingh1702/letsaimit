# Q13 — Phone centering and flow

**Source-only review; no screenshots or interaction evidence.** Read `services.js`, `section-headings.js`, built Services markup and styles. Calculations assume a 16px root.

| Viewport | Section / story width | Art width | Art left edge |
|---|---:|---:|---:|
| 320px | 280 / 280px | 280px | 20px |
| 375px | 327 / 327px | 300px | 37.5px |
| 390px | 342 / 342px | 300px | 45px |
| 430px | 382 / 380px | 300px | 65px |

The container query produces one column at all four widths. Auto margins and centered flex alignment keep all three compositions on the viewport axis. The 4% glow overhang still leaves 8.8px at the tightest viewport; section rules extend exactly to viewport edges. Sheets remain inside 9px art padding. The pricing badge’s negative margins create a deliberate overlap within the illustration’s padding.

DOM order remains illustration → category → description → native disclosure → scope. Expanded details participate in normal flow; bullets wrap without text scaling. One merged 22px/500 heading, 16px/600 titles, 14px support/control/art, nine scope titles and 27 bullets are present. Shared disclosure names preserve intended one-open behavior.

**Specific review risks:** At 320px migration text columns are only 101px wide; “Subscriptions” has no emergency wrapping rule, so font fallback/text enlargement needs checking. Each later story adds 75px before its art (44px gap, 30px padding, 1px rule), alongside ≥264px illustrations; assess collapsed-scroll density visually. Native one-open interaction and optical centering remain unverified.

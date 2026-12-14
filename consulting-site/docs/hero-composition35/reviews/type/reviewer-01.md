# Font/schema review

Reviewer: `/root/hero35_type_orchestrator/type01_font_schema`

Actually viewed: `image(20261213-134329).png` (architectural poster) and `image(20261213-134836).png` (city/handshake photograph).

**Facts.** Native `dhiraj-portfolio/.sites-checkout/dist/hero-editorial.css` and React `react-work/dhiraj-portfolio-react/public/hero-editorial.css` are byte-identical. Both declare setup `clamp(1.5rem,4vw,2.5rem)`, PAID ×4.4, INVOICE ×2, reading 1rem (lines 4–7); weights are 700/800/700 (44,66,78,83), body/actions 400/600 (102,120), actions minimum 48px (116). At default 16px root these match the requested nominal schema. High-specificity hero selectors override prior heading rules; native `build.mjs:107` and React `index.html:23` load this stylesheet last. Both `style.css:1` register the local variable font for weights 200–800.

Native `build.mjs:58–70` and React `src/components/Hero.jsx:4–28` agree on portrait, four-line heading, introduction and two actions; neither contains the advisor badge. Palette uses existing editorial variables.

**Findings/recommendations.** Minor fallback inconsistency: description inherits `'Plus Jakarta Sans',sans-serif` (`style.css:4`), while heading/actions include `system-ui` (hero CSS:42,119). Set the same stack on the hero to align all fallback text. The cqw caps (44,79,84) can relax nominal ratios under severe width/text constraints; document that behavior. Guard those cqw declarations with `@supports (font-size:1cqw)` for robust legacy fallback: declarations containing `var()` can fail at computed-value time instead of restoring preceding sizes.

**Limits.** Source/reference review only; no rendered layout, font-load, or legacy-browser verification.

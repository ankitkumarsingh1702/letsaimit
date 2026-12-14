# Footer implementation contract

Status: finalized after all24 reference readers completed. Remaining concerns are actual inner-width wrapping and visible focus, to be resolved against browser measurements. Latest user request and BRIEF override older skill examples.

## Scope and files
Baseline publicv46 / main9a3440e5fee9277c167fb13e2d207512b96d6b63.
Only #top > footer, shared on / and /services/. Preserve the entire header renderer byte for byte. Native footer functions are the tail of page-chrome.js; preserve everything before `export function footerContents`. Append footer-rooted CSS to dist/pages.css after its complete23980-byte v46 prefix. Never change other authored styles, scripts, assets, links, privacy modal or content. Native build updates dist/index.html and dist/services/index.html. Keep existing footer wrapper class `site-footer reading`; add stable id `footer` on both native/React wrappers so the published footer can be deep-linked. No new global stylesheets or runtime JavaScript.

## Reference composition
Use one centered plum-charcoal stage, max1152px, with a large faint dotted LetsAimIt watermark behind an overlapping inset sheet. The watermark repeats the existing brand for atmosphere, is aria-hidden and noninteractive, and is clipped only inside its decorative layer. No DM rebrand, reference20 logo, promotional caption, mockup surround, imported categories or new external links.

Sheet follows reference proportions: max960px or about84% of stage on wide layouts; about92% on phones. Shallow central notch: outer shoulders26%/74%, diagonals to lowered30%/70%, depth8px desktop/6px phone. Shape belongs to background pseudo-elements; do not clip content or focus rings. A restrained two-layer polygon (border plus inset paper) can make the notch visible against the dark stage; no filters on actual text. Stage near #221C24, inset sheet #FFFAF4 light and #2E272D dark. Use existing grain and subtle dot texture. Avoid large ambient glows, glass blur or decorative icons beyond existing functional assets.

## Exact markup/function interface
Root combines four .js fragments after the unchanged original header prefix (esc/icon helpers remain available):

01-shell.js defines export function footerContents(contact) and export const siteFooter. It calls footerBrand(), footerColumns(contact), footerLegal(). Structure:
- div.footer-stage
- div.footer-atmosphere aria-hidden=true > span.footer-watermark (LetsAimIt)
- div.footer-sheet
- div.footer-brand-row containing footerBrand()
- div.footer-columns containing footerColumns(contact)
- footerLegal()
siteFooter wraps in footer.site-footer.reading#footer. These class names are fixed across all fragments.

02-brand-nav.js defines footerBrand() and footerNavigation(). Brand link exact https://letsaimit.com/, original22×22 favicon, visible LetsAimIt in a separate span so the brand flex target can wrap at enlarged text without shrinking. Use min-width:0 and an emergency-wrap fallback on that span. Navigation retains footer-nav class, aria-label Footer navigation, Home/ and Services/services/ plus exact Services aria-label.

03-columns-actions.js defines footerColumns(contact). It returns four direct column children in this order:
1. footerNavigation() as nav.footer-nav.footer-column.
2. div.footer-company.footer-column with separate p.footer-company-name (LetsAimIt Private Limited) and p.footer-location (Bengaluru, India).
3. div.social-row.footer-column with two links: original mailto/email with icon(mail), exact ARIA, visible Email, class footer-action-link footer-action-link--primary; then original LinkedIn with both genuine theme images18×18, original ARIA, visible LinkedIn, class footer-action-link footer-action-link--secondary. Each label uses span.footer-action-label. Primary Email uses the currentColor SVG against the filled CTA; secondary LinkedIn retains original blue on light sheet and original white on dark sheet. This internal order maps contact-primary/social-secondary without tinting or losing the real logo. Do not retain nav-icon class on these labelled links if its global fixed-width conflicts; retain original assets/ARIA/hrefs.
4. div.footer-utility.footer-column containing the exact Privacy button type=button class privacy-button and original #top link with aria-label Back to top. Use class footer-back-to-top; visible Back to top plus existing icon(home) may be used; no icon-only target. Keep each control at least44px.

04-legal.js defines footerLegal(): div.legal-row > p.footer-copyright with exact © 2026 Dhiraj Mishra. All other legal strings appear once in company column. Legal row has a slim top rule and compact spacing; no extra copy.

## Type and color ownership
Only semantic sizes24px(1.5rem),16px(1rem),14px(.875rem). Brand24/600, main nav16/600, support/actions/legal14 with400/600 by role. Existing locally bundled Plus Jakarta Sans with system fallback. Line height1.45–1.6; no scale transform, shrinking clamp or hidden overflow on content. Atmospheric watermark optical size is an aria-hidden image-like decoration, not a fourth reading tier.
CSS root is `#top > .site-footer`; every selector starts there (optionally :root[data-theme=dark] before it). No global variables or resets. Footer scoped tokens `--footer-*` only. Use exact editorial palette from native source. All essential text/control pairs target4.5:1. Original LinkedIn colored/white assets retain aspect ratios and meaningful contrast.

## Fixed CSS token names and coordination
05-stage owns font/container/base tokens: --footer-type-brand:1.5rem; --footer-type-nav:1rem; --footer-type-body:.875rem; container-name:footer; container-type:inline-size.
15-light owns these defaults scoped to #top > .site-footer: --footer-stage:#221c24; --footer-sheet:#fffaf4; --footer-ink:#231e20; --footer-muted:#574f53; --footer-accent:#66254f; --footer-border:rgb(102 37 79/.16); --footer-rule:rgb(102 37 79/.18); --footer-action-bg:#66254f; --footer-action-ink:#fffaf8; --footer-action-hover:#501a3d; --footer-watermark:rgb(242 182 197/.18).
16-dark overrides same tokens at :root[data-theme="dark"] #top > .site-footer: sheet#2e272d,ink#fff8f5,muted#d6c9d1,accent#f2b6c5,border/rule rgb(234 201 215/.18),action-bg#fff8f5,action-ink#231e20,action-hover#f2b6c5. Stage and subtle watermark can remain stable. Every other fragment consumes these exact tokens.
Container reflow concept: default one column for genuinely narrow/enlarged layouts, two columns once available footer width >=16rem, four columns at >=54rem. At normal320px viewport the footer is ~273px after page scrollbar/outergutters, so16rem threshold permits usable2columns; enlarged32px root switches it to one column. Brand remains its compact row; copyright stays bottom. Tune after actual measured wrapping; do not change font sizes or text to force a breakpoint.
06 owns atmosphere height and watermark placement;07 owns negative overlap(sheet margin-top) and sheet inset/padding. Child agents must coordinate these boundaries so no duplicate pseudo-element/position styles conflict. 14 uses column pseudo-elements, not sheet::before. 13 uses stage::before, not watermark backgrounds or sheet notch.

## CSS contributor ownership and cascade order
05-stage.css: reset old footer widths/margins/borders/padding; use the established v46 engage breakout on footer only: position:relative;left:50%;width:min(1152px,calc(100vw - 40px));max-width:none;margin-inline:0;transform:translateX(-50%). This escapes the unchanged960px paper cap and aligns to other wide boards; never change #top/global reading. Set container footer; stage is its own positioned layer, decorative clipping elsewhere.
06-watermark.css: atmosphere/watermark placement, ghostdot lettering and solid fallback; no real-text clipping.
07-sheet.css: inset sheet geometry, notch background pseudo-element, padding, border/shadow restraint.
08-columns.css: desktopfour-column grid1fr1.35fr1fr1fr, columns min-width0, top alignment; descendants later reflow.
09-brand.css: brand row and24px genuine linked wordmark/logo22px, minimum44px target.
10-navigation.css:16px nav links,44px targets, left aligned desktop; avoid inherited footer-nav flex centering.
11-social.css:two stacked labelled actions using original icons;14px,44px controls, confident plum primary and outlined secondary; scope exact to footer. Never set display on img in a way that overrides existing brand-variant-light/dark visibility.
12-legal.css:company/location14px, legalcopyright14px, utilityPrivacy/Back to top14px, wrapping and44pxcontrols.
13-texture.css: restrained grain/dots only in stage decoration; no filter on content; may reuse existing paper grain asset (inspect actual source).
14-rules.css: three vertical gutter dividers + small cross endpoints on desktop only. Decorations must never overlap glyphs/focus.
15-light.css: explicit footer-specific light tokens, no global palette changes; styles use variables so later dark override wins.
16-dark.css:dark footer tokens/stage/sheet/link/icon contrast. Honor existing data-theme, no new theme persistence/logic.
17-phone.css:small-container layout, compact inset,2columns where actual content fits,1column for very narrow/enlarged text; safe gutters. Use container queries; no semantic font shrink.
18-tablet-desktop.css:medium2column/wide4column transitions, natural height, controlled whitespace, decorative layer proportions; preserve previous phone rules.
19-accessibility.css:focus rings >=3px,44px target guard, forced-colors and print decoration fallback; no focus clipping; motion static.

## QA contributors
20-verify-footer-scope.mjs:portable Node/jsdom audit against docs/history/version-46. Both complete bodies outside footer identical; header helper prefix unchanged; exact original footer link set and ARIA/data/privacy hooks retained; legal strings preserved once; brand/social images exact; stable footer id; no extra claims or destinations; previousCSSprefix unchanged; appended CSS strictly footer-rooted;55 other shared assets untouched. Current renderer/pagesCSS/native/React identical. Use actual native root option plus bundled-reference default. Preserve prior engagement verifier as historical evidence rather than modifying its baseline.
21-sync-react.py:safely copy native page-chrome.js, pages.css, wrapper id, and all61native files into reference/current-published; update56asset hashes only, preserve publication metadata until root records real receipt. Retain allassets and history. Explicitly fail unexpected native production inventory or QAfile presence.
22-viewport-harness.html:temporary same-origin controlled iframe UI. Select route, width320/390/560/800/1020/1200/1440, theme,root16/32; showFooter/measure/suite buttons. Store complete report in scrollable#report. Suite:20 Services cases (14normal+6enlarged) plus4Home normal320/1440 light/dark =24 actual cases. Root runs via supported browser only. Strict actual-width equality, observedDPR, no arbitrary waits; await realdocument/fonts/frames.
23-layout-measure.js:export measureFooterLayout(document,request) read-only DOM measurement. Record all required link/text contents and hrefs, source assetload dimensions, actual24/16/14remroles, exactwidth/theme/root, no documentoverflow, footer/stage/sheet centered, textnormalflow/no overlap/clipping, focus/controltarget geometry, rowlinewrap, realCSStext/background candidates. Exclude decorative watermark from reading type/contrast checks but confirmariahidden/noninteractive. Matrix and function names must coordinate with22/24.
24-contrast-check.mjs:read saved actual report, validate24-case matrix/exactrequested/observed dimensions, source/route/content groups, measuredCSSsurfacecontrast>=4.5 with honest texturepixel limitations; fail unresolved surfaces ormissingcases. No hardcoded pass or nominal palette substitution. Strict actual fields and raw evidence retained. Does not run browser.

## Integration and release
Root owns final source integration, visual refinement, actual browser/CLI checks, supported publication and export. Fullnative/React body parity must pass bothroutes; run existing15behavior tests. Verify real Privacy opens/closes and Back to top works; no email sending. Preserve public audience. Publication must be recorded using actualsavedversion/fullcommit/deploymentstatus, never predictednumber. Complete Reactexport, real screenshots and traceable review evidence accompany release.

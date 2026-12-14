# Footer contributor integration notes

The finalized `../IMPLEMENTATION-CONTRACT.md` is authoritative. These notes coordinate interfaces and do not expand production scope.

## Ownership

Root integrates native source and React, builds, measures through the supported browser, publishes, and exports. Each of the 24 implementors owns exactly one numbered executable artifact. This coordinator tracks actual spawn names and hashes. Contributors do not edit production source or one another's artifacts. Root may refine the integrated result and should reconcile refinements into the originating fragment before final hashing.

## Markup

Fragments 01–04 share the existing native `esc` and `icon` helpers. Function declarations remain hoistable. `footerColumns(contact)` returns four direct column children. Every page wrapper is `footer#footer.site-footer.reading`.

Root amended the social pair: Email is first and primary, using the original currentColor mail SVG; LinkedIn is second and secondary on the sheet-colored surface, keeping the genuine blue/light and white/dark assets. The label spans are `.footer-action-label`, the brand span is `.footer-brand-name`, and the utility anchor is `.footer-back-to-top`.

## Decorations

06 owns `.footer-atmosphere`/`.footer-watermark`; 07 owns sheet overlap, inset/padding and both notch background pseudos; 13 owns `.footer-stage::before`; 14 owns `.footer-column` pseudos at wide layout only. Decorative layers use `pointer-events:none`. Real content must not inherit clipping or filters.

## Responsive cascade

05 sets the existing 1152 px viewport breakout plus `container-name:footer` and `container-type:inline-size`. 08 defines a compact one-column baseline and the fixed wide proportions. 17 defines the narrow default and 16 rem two-column threshold. 18 defines medium spacing and the 54 rem four-column threshold; it must not override the narrow layout. 14 uses that same 54 rem threshold for three column dividers. Root owns tuning based on measured wrapping.

## QA shared schema

22 imports `measureFooterLayout` from `./23-layout-measure.js`. Request fields are `requestedRoute` (`/` or `/services/`), `requestedWidth`, `requestedRootFont`, and `requestedTheme`. The report envelope is `{schemaVersion:1,mode:'required-24'|'single',running:false,cases:[...]}`. Required suite: Services widths 320/390/560/800/1020/1200/1440 × light/dark × root 16, plus Services 320/390/1440 × light/dark × root 32, plus Home 320/1440 × light/dark × root 16. Twenty-four unique cases in total; DPR is observed, never assumed.

23 records actual route/URL, `actualWidth`, `clientWidth`, `actualRootFont`, `theme`, nested `actual` viewport/DPR/font readiness metadata, `checks`, `issues`, source content/links/assets, geometry and `contrastPairs`. Each pair uses `{id,role,text,foreground,backgrounds:[{color,source}],unresolved:[],basis}`. 24 rejects missing/duplicate cases, requested/actual mismatches, invalid or unresolved surfaces and ratios below 4.5. No palette constants may substitute for observed computed CSS colors. 22/23/24 should coordinate exact detailed field names before final delivery. Sheet fill may be on its `::after` pseudo; 23 must resolve that measured fill before the dark stage. Keep raw evidence compact: footer-specific computed data, not repeated full-page CSS dumps.

Use these ten required text-pair identities consistently: `footer-brand`/`brand`/LetsAimIt; `footer-nav-home`/`navigation`/Home; `footer-nav-services`/`navigation`/Services; `footer-company`/`company`/LetsAimIt Private Limited; `footer-location`/`location`/Bengaluru, India; `footer-email`/`action`/Email; `footer-linkedin`/`action`/LinkedIn; `footer-privacy`/`utility`/Privacy; `footer-top`/`utility`/Back to top; `footer-copyright`/`legal`/© 2026 Dhiraj Mishra. The first is 1.5rem, both navigation entries are 1rem, and all others are .875rem. There are six destinations, seven controls including Privacy, three source images (one theme variant hidden), and two existing functional inline SVGs. Actual focus-state evidence must be distinguished from potential outline geometry or static CSS declarations.

No browser, accessibility, contrast or publication pass is claimed until root actually performs and records that check.

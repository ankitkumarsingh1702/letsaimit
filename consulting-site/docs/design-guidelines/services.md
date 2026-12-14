# Services: editorial artwork revision

> Historical artwork guidance. The latest 14 December 2026 consulting amendment
> imports the supplied v51 horizontal Services carousel: three category groups,
> nine complete cards, 16px service titles and 14px copy. Rotation advances every
> six seconds, pauses while hovered/focused and resumes outside, with an explicit
> pause/resume control and reduced-motion handling. See the current
> [React export README](../../README.md). The artwork guidance below and the
> earlier three-column amendment are historical.

## Scope and source

This revision continues public v41, commit `bf03834fcd49416e64d444388ebc2fb2462bf56d`. Only the three compositions inside `#services` change. The latest request is for purposeful minimal artwork and confident approved colors. It supersedes the prior thin workflow schematics. Keep all nine service names, approved paragraphs, 27 original source capabilities, six category anchors and reading typography.

The shared module `service-illustrations.js` supplies nine original flat paper-object illustrations. `services.js` renders them as decorative inline SVG with a common240×100 viewBox. The actual capability description remains selectable, accessible HTML. There are no invented data points, logos, arrows, miniature interfaces, gradients, shadows or new animation.

| Service | Illustration |
| --- | --- |
| GTM Strategy | Three-panel folded map with a clear route |
| Product & Pricing Strategy | Three unequal price tags with a shared opening |
| Partner Ecosystem | Interlocking paper links |
| Salesforce CRM | Open cradle holding customer records |
| CPQ & Revenue Cloud | Folded contract with a binding strip |
| Billing Systems | Folded receipt across a ledger |
| Data Migration | Records passing through an open square gate |
| M&A Integration | Unequal structures forming one shared arch |
| Middleware & Integration | Alternating over/under paper bands |

## Color and material

Use flat, opaque existing tokens: plum`#66254F`, honey`#F7C66A`, coral`#ED805C`, violet`#80629F` in light mode; plum becomes blush`#F2B6C5`, coral`#F7A584`, violet`#BAA0D3` in dark mode. Honey stays the same. The shared warm paper`#FAF6F0` and dark plum`#241F23` canvas and existing grain remain. Use paper-colored gaps where overlap needs separation. Keep text highlights in the existing soft honey/orchid/blush tones.

## Typography and layout

The main title remains24px desktop/22px phone. Category headings remain16px, weight600, line-height1.5. All prose uses locally bundled Plus Jakarta Sans,14px desktop/tablet and12px at560px or below, weight400, line-height1.7. Service names match their paragraph size at weight600. Captions remain12px, weight600, line-height1.5. These are the approved scale retained for this artwork-only request.

The stage is`min(1200px, calc(100vw - 40px))`, centered on the existing page axis. Prose occupies96% without the previous840px cap. At560px or below, use16px outer gutters and full-width prose. Illustrations use`min(44%, 200px)` in both breakpoint ranges so they do not suddenly shrink above560px. Preserve content-driven heights and wrapping. Keep8px between art and captions,12px between paragraphs, and20px on both sides of category boundary rules.

Quote/leader rows use28px desktop/24px phone; decorative quotes use32px/28px. Dashed leaders are retained abstract framing. Their proportional coordinates do not track individual highlighted words and must not be described as exact attached annotations. Category headings remain above their compositions. The three-category layout stays open, without cards or disclosures.

## Accessibility, preservation and review

Artwork and repeated captions remain decorative and nonfocusable, hidden from assistive technology. No essential meaning is available only in the drawings. Existing forced-colors and print rules suppress decoration; those rules do not imply those environments were tested.

Source parity requires the same module and renderer in React, matching CSS, matching native production reference, equivalent prerendered route bodies and56 identical shared files. Home, all Services content outside the target, shared heading,55 unaffected assets/styles, menu behavior, corrected logos and qualified Personio claims remain protected against v41.

The latest requested team is12 reviewers—four each for Strategy, Systems and Transformation—plus two coordinators,14 distinct agents. Follow-up implementation uses the same agents. Three earlier reference readers are supplemental work, not counted in this14-person team. Read current`../services-artwork42/verification.json` for actual test results and visual limitations; historical evidence does not validate this revision.

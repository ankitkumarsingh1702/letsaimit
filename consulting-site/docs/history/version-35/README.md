# Dhiraj Mishra — advisory portfolio in React

A complete React equivalent of the existing static consulting portfolio. The current whole-hero composition combines Dhiraj's portrait, live architectural typography, the exact software-company introduction, matching actions and the supplied city/handshake photographic base.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Export date: 13 December 2026, Asia/Kolkata.
- Release: **public Site v35**, successfully published on 13 December 2026.
- Published/source commit: `e6ad91d6f5174e3b8840c37d4110069020423617`.
- Revision baseline: public Site v34, commit `5f1bc516a734ddcc256b7f0baf9d8e3948339d0d`.

## Whole-hero revision

The portrait, headline, introduction and action pair now share one center axis. The separate “Independent advisor” badge is removed. PAID is the dominant architectural word, with fine plan detail inside its natural letterforms. INVOICE uses a wider optical closing size. Open construction guides, subtle paper grain and the supplied grayscale image connect the elements into one composition.

The full title remains “From first lead to paid invoice.” The introduction remains “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” Let’s talk still leads to `#contact`; Services still leads to `/services/`.

| Hero role | Normal responsive size | Weight |
| --- | --- | --- |
| Setup lines | 24–40px | 700 |
| PAID | 105.6–176px | 800 |
| INVOICE. | 48–80px | 700 |
| Introduction | 16px / 1.55 leading | 400 |
| Actions | 16px / 1.5 leading | 600 |

All use locally bundled Plus Jakarta Sans. Container ceilings of 18cqw / 42cqw / 19cqw preserve complete focal and closing words under enlarged text. No glyph stretching, extra font, fixed text height, ellipsis or line clamp is introduced. The action pair uses 48px minimum height, 12px gap and matching 2px corners; it stacks when larger text needs room.

The actual 540×360 supplied image is bundled unchanged at `public/assets/hero/city-handshake.png`. A top-aligned 2:1 crop removes lower blank space while preserving the skyline and clasp. The scene uses multiply on ivory and inverted grayscale/screen on dark plum, with soft side and vertical masks. It adds no separate white card. The maximum 720px background width enlarges the supplied image 1.33×; its softness is intentional for a subdued photographic base.

Full contract: `docs/design-guidelines/hero-composition35.md`.

## Responsive and behavior evidence

`docs/hero-composition35/browser-layout.json` records 12 actual Chrome viewport cases at widths 320, 360, 390, 560, 561, 767 and 1280px. The 768px fixture selection produced an actual 767px viewport, recorded explicitly. Cases include light/dark appearance, 32px root text at 320 and 390, and JavaScript-disabled Home at 390.

All cases record the font and background image loaded, zero horizontal overflow, and center offsets below 0.02px. At normal text size the four headline tiers remain whole; the introduction occupies three lines at 320/360 and two at 390 and above. At 32px root text, the middle headline phrase reflows, body copy grows to 32px, and actions stack. Display roles have fitting ceilings, so this does not claim uniform doubling of every headline tier. Long enlarged copy can naturally contain a single-word line.

The initial orphan period and 6px enlarged-phone guide overflow are documented in historical intermediate measurements and resolved in the final record. A desktop spacing refinement places the 1280px CTA pair's lower edge at 753.984px. This is measured geometry, not a physical-device or short-height screenshot claim.

Local preview screenshot capture failed with a protocol timeout. The actual public v35 Home was then inspected and captured in light and dark at a 1363×936 browser viewport. Both action destinations were clicked: Services opened `/services/`; Let’s talk reached the visible Get in touch section. Services retained nine service names, 27 visible bullets and zero details disclosures. The original light theme was restored. Public screenshots and the live DOM observations are in `docs/hero-composition35/`; root verification is in `docs/verification.json`.

The existing 15 behavior tests passed, covering hydration, navigation and legacy bookmarks, theme persistence, contact draft behavior, disclosures, recommendations and photo motion. Native/React preservation verifies equivalent body markup on both routes and 50 byte-identical shared assets/styles. Scope checks compare against v34: every body element outside the full hero is unchanged, as are the 48 other pre-existing assets/styles. Services HTML is byte-identical to v34.

## Completed review team

This whole-hero request used **52 new agents: 24 reference-image readers, 24 implementation/validation reviewers and four orchestrators**. Earlier v34 agents and ROOT are excluded. Reactivating the same reviewer for a screenshot follow-up did not increase the count.

All 48 reviewers viewed both supplied reference images. The final eight additionally inspected both actual public v35 light/dark screenshots. They found no blocking visual defect in those desktop captures. Their reports distinguish direct visual observations from ROOT’s responsive measurements and behavior tests. The tall tower tip is deliberately faint; dark inversion gives the hands mild photographic-negative tones while preserving recognition.

`docs/hero-composition35/review-roster.json` contains all canonical agent names, completed statuses, report hashes and evidence paths. Four aggregate audits and all 48 individual reports are included.

## Pages and protected content

| Home | Services |
| --- | --- |
| Hero and selected work | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact back to Home |

Services remains plain editorial text on a 760px reading rail. Strategy, Systems and Transformation retain nine service names, 27 bullets and three introductions, all immediately visible. No service cards, illustrations or collapsed View details controls are restored.

All eight non-hero page/section titles retain 24px desktop / 22px phone type, 16px item titles and 14px supporting copy. Personio's EUR 646K remains annual recurring revenue **at stake**; 12,200 remains the **2027 renewal-program scope**. The revision adds no new business claims or another project's identity.

## Run and build

Use Node.js 22.12 or later.

```bash
npm ci
npm run dev
```

Production:

```bash
npm run build
npm run preview
```

Serve `dist/` over HTTP at the domain root. Both routes are prerendered with complete primary content before JavaScript runs.

Verification:

```bash
npm run verify
node scripts/verify-scoped-revision.mjs
npm test
```

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Hero.jsx` | Current complete hero composition |
| `public/hero-editorial.css` | Scoped type, guide system, photo blend and fallbacks |
| `public/assets/hero/city-handshake.png` | Exact user-supplied image |
| `src/components/SectionTitle.jsx` | Preserved common title component |
| `src/gallery/section-headings.js` | Eight approved title strings and tones |
| `src/data/experience-gallery-data.js` | Current career chronology |
| `public/` | Complete local images, fonts and authored styles |
| `reference/current-published/` | Exact complete native production output |
| `reference/preservation-manifest.json` | Release identity and shared-file hashes |
| `docs/hero-composition35/` | Current reference reviews, measurements and validation |
| `docs/history/version-34/` | Exact prior hero/source metadata and validation baseline |

The managed Site repository is a separate static HTML/CSS/JavaScript project, built with `build.mjs`. Its authored `dist` files must never be deleted as disposable output. This React export preserves equivalent markup, assets, styling and behavior; it does not replace the publishing repository with a React app.

## Accessibility and limits

Meaningful text remains in the DOM. The supplied background image is decorative, with empty alt text and an `aria-hidden` wrapper. The portrait retains Dhiraj's name. Focus styles, reduced-motion behavior, no-script content, forced-color and print fallbacks remain in source. Browser geometry covers the specified simulated widths; no physical-device or Safari testing is claimed. Full texture/reference resemblance is an optical judgment, not a pixel-match certification.

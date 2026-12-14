# Dhiraj Mishra — advisory portfolio in React

A complete React equivalent of the existing static consulting portfolio, matching **public Site v36**. This revision changes only the hero headline's font and optical proportions to follow the supplied architectural reference.

- Home: https://dhiraj-mishra-advisory.one92843.chatgpt.site/
- Services: https://dhiraj-mishra-advisory.one92843.chatgpt.site/services/
- Published/source commit: `df1293f63e3e06c83de0729c45dbfdb69c8f9b3e`.
- Revision baseline: public Site v35, commit `e6ad91d6f5174e3b8840c37d4110069020423617`.
- Export date: 13 December 2026, Asia/Kolkata.
- Audience: public, preserved from the existing Site.

## Current headline amendment

The user explicitly overrides Plus Jakarta Sans for the complete “From first lead to paid invoice.” headline. The H1 now uses locally bundled **Archivo variable**. PAID uses a heavy condensed cut; the setup and closing lines use wider cuts of the same family. The existing introduction, actions, navigation and every other section continue to use Plus Jakarta Sans.

Both current user images and an actual equal-cap-height Anton/Archivo specimen were inspected. Archivo provides the closer combination of narrow heavy strokes and wider supporting lines. The original reference font cannot be identified with certainty from its raster image; this is a visual match, not a confirmed identification.

| Headline role | Normal responsive size | Weight | Actual font width axis |
| --- | --- | --- | --- |
| FROM / FIRST LEAD TO | 24–40px | 700 | 100 |
| PAID | 134.4–224px | 900 | 62 |
| INVOICE. | 43.2–72px | 700 | 110 |

Container fitting ceilings are 18cqw / 54cqw / 18cqw. PAID uses .76 leading, while the setup and closing use 1.15 and 1.08. The desktop focal line occupies approximately 380px. Its taller cap height supplies the reference's weight and impact without widening the approved hero. There is no `scaleX`, synthetic bold, image-based wording, ellipsis or fixed text height.

The font file includes both variable axes and original outlines. Its Latin subset is 88,620 bytes. The SIL Open Font License and original source URL/hash are included. Home preloads it; Services does not.

Current contract: `docs/design-guidelines/hero-headline36.md`.

## Retained approved hero and content

Dhiraj's original portrait, the headline, introduction and action pair retain the same center axis. Open construction guides, fine plan texture inside PAID, warm ivory/deep plum colors and the supplied city/handshake image remain unchanged. The separate Independent advisor badge is still absent from the hero.

The introduction remains “I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.” Let’s talk leads to `#contact`; Services leads to `/services/`. Introduction and actions remain 16px. The original image is bundled unchanged at `public/assets/hero/city-handshake.png`, with the approved crop, masks and theme blend.

The entire Home and Services body markup remains equivalent to v35. The native Services HTML is byte-identical. All 49 other pre-existing shared assets/styles and all non-heading CSS declarations within the hero stylesheet remain exact. No runtime behavior is changed.

Retained composition contract: `docs/design-guidelines/hero-composition35.md`.

## Verification performed for v36

- Native build and native source check passed.
- React production build and prerendering passed.
- Native/React comparison passed on both routes, including the complete body element order, attributes, text and classes.
- All 52 shared assets/styles match byte for byte between native reference, React source and React build.
- The v35 scope gate checks the complete hero and body, protected CSS, 49 unchanged original files, all eight other section titles, all links, and Services' nine names and 27 open detail bullets.
- Ten actual Chrome viewport cases cover 320, 360, 390, 767 and 1280px, light/dark, enlarged root text and JavaScript-disabled Home. The requested 768 fixture produced actual 767px and is recorded accurately.
- Recorded cases loaded Archivo and had zero horizontal overflow. PAID and INVOICE. remain complete. At normal text sizes, all four tiers stay on individual lines and the intro uses two or three lines.
- Enlarged-root cases at 320/390 let the middle phrase reflow, enlarge the body copy and stack the actions. Display roles are capped to fit, so this is not a claim that every display glyph doubles uniformly.
- The actual public v36 Home was inspected and captured in light and dark with a reported browser viewport of 1363×936 (saved JPEG pixels: 1348×926). Both screenshots show complete focal glyphs, a clear gap to the guide rules, centered tiers and readable introduction/actions. The existing appearance control was used, and the original light appearance was restored.

The local preview screenshot API timed out; it is not counted as a visual pass. Public screenshots were successfully captured after publication. No physical-device or Safari coverage is claimed. The existing 15 behavior tests were not rerun for this font-only revision; their v35 results remain in the historical record. Runtime and body markup are unchanged.

Current evidence is in `docs/headline-font36/`, `docs/verification.json`, `docs/preservation-report.json` and `docs/scoped-revision-check.json`.

## Actual reviewers

This font-only revision used **two new reviewers**: `headline_font_reference36` and `headline_scope_review36`. Reusing those reviewers for the final public screenshots does not increase the count. Their reports distinguish actual visual inspection from ROOT's viewport measurements. The 52-person team described in the v35 history belongs to that earlier whole-hero revision, not this font amendment.

## Pages and protected decisions

| Home | Services |
| --- | --- |
| Hero and selected work | Services I offer |
| Work experience | Results |
| Where revenue gets stuck | Recent work with Personio |
| What colleagues say | How I work |
| Get in touch | Contact back to Home |

Services remains plain editorial text on its 760px rail. Strategy, Systems and Transformation retain all nine service names, 27 bullets and three introductions, immediately readable. There are no service cards, illustrations or collapsed View details controls. About and Built at remain removed.

The eight non-hero main titles retain 24px desktop / 22px phone type; item titles remain 16px and supporting copy 14px. Personio's EUR 646K is annual recurring revenue **at stake**; 12,200 is the **2027 renewal-program scope**. No business claim or other project identity has been introduced.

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

Serve `dist/` at the domain root. Home and Services are prerendered from the same React components and contain their primary content before JavaScript runs.

Verification:

```bash
npm run verify
node scripts/verify-scoped-revision.mjs
```

The preserved behavior suite is available through `npm test`; its presence does not imply it was rerun for v36.

## Source map

| Path | Purpose |
| --- | --- |
| `src/components/Hero.jsx` | Approved hero markup, unchanged from v35 |
| `public/hero-editorial.css` | Headline amendment; retained guides, texture, photo and fallback rules |
| `public/assets/fonts/archivo-latin-variable.woff2` | Local variable display font |
| `public/assets/fonts/archivo-OFL.txt` | Bundled font license |
| `src/entry-server.jsx` and `index.html` | Home-only display-font preload |
| `src/data/experience-gallery-data.js` | Current career chronology |
| `public/` | Complete local images, fonts and authored styles |
| `reference/current-published/` | Exact complete native v36 production output |
| `reference/preservation-manifest.json` | Verified release identity and shared-file hashes |
| `docs/headline-font36/` | Current references, font comparison, review reports and public evidence |
| `docs/history/version-35/` | Exact previous release baseline and verification |
| `docs/hero-composition35/` | Historical whole-hero review and evidence |

The managed Site repository remains a separate static HTML/CSS/JavaScript project built with `build.mjs`. Its authored `dist` files must not be deleted as disposable output. This React export preserves equivalent markup, assets, styling and behavior without converting the managed repository into a React app.

# Dhiraj Mishra — Lead-to-Cash Advisory

Public portfolio: https://dhiraj-mishra-advisory.one92843.chatgpt.site/

The site has two independently rendered pages:

- **Home**: introduction, selected work, experience, revenue problems, recommendations and contact.
- **Services**: Services I offer, Results, Recent work with Personio and How I work.

## Edit and build

`content.js` stores approved copy; `build.mjs` renders both HTML routes. Section renderers and scoped styles preserve the shared design. Runtime behavior is in `dist/app.js`, with self-hosted assets under `dist/assets`.

Run `npm run build` after editing source, then `npm run check`. There are no third-party native runtime dependencies. `.openai/hosting.json` identifies the existing Site and its static `dist` output. Preserve the current audience through the supported Sites publication workflow.

## Current Services design

The latest user instruction removes cards and UI illustrations from `#services`. Strategy, Systems and Transformation are normal editorial sections. All nine service titles, 27 bullets and three plain-English introductions remain visible in their original order. The 760px text rail matches Results, Personio and How I work. Desktop title/list rows stack into a continuous reading flow on phones. There are no service disclosures or reserved artwork columns.

Read `docs/design-guidelines/services.md` and `docs/services-plain/` for the current design contract and evidence. Earlier illustrated Services layouts are historical. Results still has four company groups and six metrics; Personio is a separate section with two qualified figures and its engagement details. All four How I work options are present on Services, as requested in the later page split.

## Shared visual rules

Use bundled Plus Jakarta Sans, the existing warm paper/grain canvas and approved light/dark palette. The current hero follows four typographic rows: “From” / “first lead to” / oversized “paid” / “invoice.” It uses constructed plan linework clipped inside the focal letters and open, unequal dimension guides. The assembly is centered with a shared internal left edge. Supporting rows scale 24–40px, PAID 105.6–176px, and the complete introduction stays 16px. Container-aware ceilings preserve complete words under enlarged text. The original portrait, advisor label and all CTA markup and styling remain exact from version 33.

All eight page/section titles share 24px desktop / 22px phone at weight 600, centered text and a quiet lower-third color accent. Selection rectangles and handles are removed. Heading blocks use 24px bottom spacing; an existing heading introduction sits 12px below its title. Category and item titles remain 16px at weight 600; supporting copy and actions remain 14px. Essential content stays open and naturally wraps.

Read `docs/design-guidelines/hero-type34.md` for the current headline/introduction contract. The three-tier blueprint hero is historical version 33. The non-hero title rules in `docs/design-guidelines/headings.md` remain current; its old two-band hero is historical version 32. The reusable Portfolio Editorial Consistency skill and other section guidelines still apply outside this scope; latest user corrections take precedence.

## Navigation and contact

The shared header exposes Home and Services. Old Home service/result bookmarks forward to the new page. Contact links return to `/#contact`. The contact form validates input and prepares an email draft for the visitor to send; it does not post to a server. Existing recommendations, career disclosures, scroll behavior, theme preference and reduced-motion support are preserved.

## Verification records

- `docs/hero-type34/`: current four-tier typography, real review rosters and browser evidence.
- `docs/hero-blueprint/`: historical version 33 three-tier headline treatment.
- `docs/heading-refresh/`: version 32 hero history and the still-current eight-title treatment.
- `docs/services-plain/`: preserved plain Services design and version 31 evidence.
- `docs/page-split/`: two-page navigation contract and version 30 checks.
- `docs/design-guidelines/`: current section-specific requirements.
- Earlier revision folders: historical designs and provenance.

The matching React export includes build, behavior, native/React preservation and scope checks. The current scoped check compares with version 33: every body element outside the headline and introduction remains unchanged, including the portrait, advisor label, CTA, eight main titles, service details, claims and contact destinations. It separately compares every CTA CSS rule and confirms that the complete native Services HTML is byte-identical to version 33.

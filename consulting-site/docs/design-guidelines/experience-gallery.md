# Experience gallery

Adaptation of the user-supplied Everyday Essentials Gallery blueprint,11 December2026.

## Scope

The target is `#experience > ol`. The existing shared section heading, hero, other sections and editorial palette remain in place. The experience content rail widens to880px to permit the supplied three-column threshold. Built-at and About remain removed.

## Structure

The list contains 11 independent company records in reverse chronology. The user's newly supplied career history is authoritative. Personio is Jul 2026–Present; Pebl ends in Apr 2026. Intuit contains two separately dated positions. Cisco, goTransverse and Rackspace each have their own record; KT, Bristlecone India and Wipro Technologies are also separate. No grouped-period placeholders or inferred early-career achievements remain.

Each record contains5:4 notched media, an authentic company mark, period, company heading, short role/work summary, primary action and native expandable detail. The article has no enclosing background, border, radius or shadow. Illustrations are conceptual work diagrams, not product screenshots or representations of actual customer records.

The exact supplied objectBoundingBox clip path is retained in `experience-gallery-render.js`. The disc uses `clamp(44px,17cqi,61px)` at `top:calc(80cqi - var(--disc))`. Its arrow uses `M6 18 18 6M7.5 6H18v10.5`; the artwork is a single link hit area.

## Type and layout

Plus Jakarta Sans is inherited. The latest user instruction overrides the earlier gallery font sizes: exactly two sizes inside every record, at every viewport. Company headings use `--career-type-company: 1rem` (16px), weight 700, line height 1.375. Every role, date, action, group heading, skill and expanded paragraph uses `--career-type-copy: .875rem` (14px). Role weight is 500; dates and body 400; actions and nested headings 600. Text respects the browser's root font size. No phone size override, truncation or clamping is used. The section h2 retains the shared 24px desktop/22px phone role.

The named gallery container uses three columns above54rem, two through54rem, one through36rem. Articles provide local query units for the media/disc geometry. Open details remain full-width and do not stretch neighboring cards. Actions stack when text enlargement reduces the effective width.

## Color mapping

The supplied accent/tint families stay bound to each company, independently of chronology: Personio/location, Pebl/calendar, Salesforce/wallet, DocuSign/memory, Intuit/consent, Cisco/advisor, goTransverse/career, Rackspace/messages, Wipro/puppy, Bristlecone/todos and KT/location. Light/dark values are in `dist/experience-gallery.css`. Media receives the supplied brightness(.88) saturate(.9) adjustment in dark appearance. The enclosing article and detail remain transparent on shared #FAF6F0 / #241F23 paper.

## Artwork precision

Each company has an independently authored 400×320 SVG drawing. Composition follows an 8-unit grid, 2.4-unit exterior/connectors, 1.6-unit divisions, radius 4/8 and a consistent 6-unit lower-right extrusion. Colored faces replace pale document piles. Logo space and the notched lower-right corner remain clear. Fine seeded grain and a faint drafting grid blend with exact supplied backdrop stops; the only shadow is a small contact shadow (1,2,1,.12). No generated text, fabricated screens, arbitrary numbers or handmade company logos appear.

Personio shows a subscription-routing loop; Pebl configurable quoting and acceptance; Salesforce validated contract migration; DocuSign partner ordering and a discount matrix; Intuit matched reconciliation and tool consolidation; goTransverse usage rating; Rackspace infrastructure and databases; Cisco service integration; KT SOA routing; Bristlecone SQL/adapter work; Wipro request/response services. These are conceptual illustrations of the supplied work or skills, not claims about proprietary product interfaces.

Cisco uses the unmodified inline logo from the official Cisco.com homepage. Personio uses only its company logo in this entry. All other authentic local company assets are retained.

One contrast correction preserves the provided palette: the light rose/messages pill uses editorial ink#231E20 over tint#F7D8DE because the supplied accent/tint text pair is4.33:1. Its disc keeps the specified accent and white arrow. All rendered action label/disc pairs exceed4.5:1.

## Actions

The first five records link to existing work/results. The Intuit link opens its containing More results disclosure before native fragment navigation. Older entries link to verified official company websites, explicitly labeled Company site. Each More about disclosure reveals approved scope. There are no product Try, job Apply or Save controls.

## Files

- `experience-gallery-data.js`: approved content, logo references and destinations.
- `experience-gallery-art.js`: locally authored vector work illustrations.
- `experience-gallery-render.js`: shared SVG definitions/media and native markup.
- `dist/experience-gallery.css`: scoped presentation.
- React mirrors use the same data, media and art helpers.

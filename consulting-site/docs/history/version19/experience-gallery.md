# Experience gallery

Adaptation of the user-supplied Everyday Essentials Gallery blueprint,11 December2026.

## Scope

The target is `#experience > ol`. The existing shared section heading, hero, other sections and editorial palette remain in place. The experience content rail widens to880px to permit the supplied three-column threshold. Built-at and About remain removed.

## Structure

The list contains11 independent employer records. LetsAimIt for Personio is one consultancy relationship. Cisco Webex, GoTransverse and Rackspace each have an entry; Wipro, Bristlecone and Korea Telecom are also separate. No precise employer dates or job titles are inferred from the two grouped career periods.

Each record contains5:4 notched media, an authentic company mark, period, company heading, short role/work summary, primary action and native expandable detail. The article has no enclosing background, border, radius or shadow. Illustrations are conceptual work diagrams, not product screenshots or representations of actual customer records.

The exact supplied objectBoundingBox clip path is retained in `experience-gallery-render.js`. The disc uses `clamp(44px,17cqi,61px)` at `top:calc(80cqi - var(--disc))`. Its arrow uses `M6 18 18 6M7.5 6H18v10.5`; the artwork is a single link hit area.

## Type and layout

Plus Jakarta Sans is inherited. Gallery titles are20px desktop/tablet,18px phone,700/1.25/-.025em. Summaries and details are16px,400/1.55. Action labels are14px,600/1.45; dates14px,400/1.45. The section h2 keeps the page's existing24px desktop/22px phone role.

The named gallery container uses three columns above54rem, two through54rem, one through36rem. Articles provide local query units for the media/disc geometry. Open details remain full-width and do not stretch neighboring cards. Actions stack when text enlargement reduces the effective width.

## Color mapping

The exact supplied accent/tint sequence is used: location, calendar, wallet, memory, consent, advisor, career, messages, puppy, todos. The eleventh record reuses location. Light/dark values are in `dist/experience-gallery.css`. Media alone receives brightness(.88) saturate(.9) in dark appearance.

One contrast correction preserves the provided palette: the light rose/messages pill uses editorial ink#231E20 over tint#F7D8DE because the supplied accent/tint text pair is4.33:1. Its disc keeps the specified accent and white arrow. All rendered action label/disc pairs exceed4.5:1.

## Actions

The first five records link to existing work/results. The Intuit link opens its containing More results disclosure before native fragment navigation. Older entries link to verified official company websites, explicitly labeled Company site. Each More about disclosure reveals approved scope. There are no product Try, job Apply or Save controls.

## Files

- `experience-gallery-data.js`: approved content, logo references and destinations.
- `experience-gallery-art.js`: locally authored vector work illustrations.
- `experience-gallery-render.js`: shared SVG definitions/media and native markup.
- `dist/experience-gallery.css`: scoped presentation.
- React mirrors use the same data, media and art helpers.

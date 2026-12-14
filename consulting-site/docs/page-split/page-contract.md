> Current Services presentation: see [plain Services guideline](../design-guidelines/services.md). The later scoped revision removes illustrations and uses a 760px text rail; the two-page routing contract below remains unchanged.

# Home and Services: current page contract

The current scope is a two-page split of the existing portfolio, using its original source. The requested sections move together; Home’s approved content, career records, references, illustrations and interactive behavior stay intact apart from their destinations.

## Routes and reading order

- `/`: introduction → selected-work strip → Work experience → Where revenue gets stuck → What colleagues say → Get in touch.
- `/services/`: Services I offer → Results → Recent work with Personio → How I work → contact destination.

The header always exposes Home and Services, with `aria-current="page"`. The menu contains the current page’s section destinations. Contact links on Services go to `/#contact`.

The Services page has one h1; subsequent sections use h2. Its three service categories use h2, their capabilities use h3. This semantic hierarchy does not change the visual typography: section/page titles 24px desktop and 22px phone, category/item headings 16px, supporting text 14px, all in the existing Plus Jakarta Sans. Rem sizing respects text enlargement.

## Content preservation

All 9 services, 27 capability bullets, 3 diagrams, 6 company result metrics, 2 qualified Personio figures, 5 Personio engagement notes and 4 approved engagement options remain readable without a disclosure. The original 9 service names and 27 bullets are not shortened. EUR 646K is ARR at stake,12, 200 is the 2027 renewal scope, 80%+ is a target and1, 233hours describes annual rework.

No Work Experience dates or claims were changed. The previously removed About and Built-at sections stay removed. How I work is restored on Services because the current request explicitly includes it.

## Layout

The inherited warm-paper/grain shell and plum/honey/coral/violet tokens serve both pages. No new hero or enclosing white panels are added. The Services rail is 880px; Results, Personio and engagement content use 760px. The existing compact service composition keeps text wider than its 300px illustration and a 24px internal gap. Capability details remain visible.

Services-page section boundaries use 48px margin and 32px top padding, reducing to 36px and 28px on phone. The first section has no separator or inter-section padding. Header navigation wraps naturally at enlarged text sizes; footer actions do not shrink below their labels.

## Compatibility

Static HTML exists at both routes and includes all primary content before JavaScript. Existing Home bookmarks for Services, Results, Personio, engagement and individual result IDs forward to the same target on `/services/`, retaining query strings. Navigation still works without JavaScript; the Home fallback links to Services. Theme, privacy and navigation initialize on both pages; contact and recommendation behavior safely skip pages without those components.

Native and React builds must have the same parsed body for both routes and exact copies of the shared 48 assets/stylesheets. The scoped verifier checks retained Home content, source diagrams, approved copy, numbers, unique IDs and cross-page anchors against version 29.

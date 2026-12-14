# Home and Services page split

The approved design and content are divided into two independently prerendered pages.

- Home: introduction, selected work, experience, revenue problems, recommendations and contact.
- Services: Services I offer, Results, Recent work with Personio and How I work.
- All essential Services-page content is immediately visible. Original figures keep their qualifications.
- Shared navigation, contact links and legacy bookmarks connect both routes.
- Section titles use 24px desktop / 22px phone, item headings 16px and supporting text 14px.

## Review and validation

54 distinct reviewers completed their bounded tasks under four orchestrators: 24 reference-image reviewers, 22 design/typography/texture/alignment/fidelity reviewers and eight clarity/spacing reviewers. `review-summary.json` links the individual rosters and the independent integration gate. No unresolved release blocker remains.

`build-verification.json` records the 15 passing automated checks. `browser-verification.json` records local browser geometry and interaction checks, including 320–1280px frames, enlarged text and a no-JavaScript route. These are not physical-device tests. Final public verification and publication identity are recorded in the matching React export's `docs/verification.json` after deployment.

`page-contract.md` defines the final route, content and styling contract. `baseline-v29.json` captures the pre-change deployment hashes.

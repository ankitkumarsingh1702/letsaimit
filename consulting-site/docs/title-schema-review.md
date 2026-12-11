# Section title schema review

Reviewed 11 December 2026. Read-only source audit; no application files changed.

## Finding

The body-section titles already use one type role. The company-experience label is the outlier because its markup is a metadata paragraph rather than a section heading.

| Role | Desktop at a 16px root | Phone at ≤560px | Other properties |
| --- | --- | --- | --- |
| Existing About and other body-section h2 | 24px (`--heading: 1.5rem`) | 22px (`--heading: 1.375rem`) | Plus Jakarta Sans, weight 500, line-height 1.35, letter-spacing −.02em, primary ink, centered |
| Current Built and shipped at | 14px (`--meta: .875rem`) | 14px | Plus Jakarta Sans, weight 400, line-height 1.5, zero tracking, muted ink |

These values follow the actual stylesheet cascade; this reviewer did not run a browser computed-style check. Current `#about-title` has no private typography override. Its role comes from the global h2 rule, the later shared-type rule and `.section-heading` alignment.

## Minimal recommended change

In native `build.mjs` and React `src/components/CompanyHistory.jsx`, replace only the company label paragraph with:

```html
<header class="section-heading">
  <h2 id="built-at-title">Built and shipped at</h2>
</header>
```

Keep the outer `div.reading.built-at`, grid, names and portrait intact. Replace the later `.built-at > .eyebrow` override with:

```css
.built-at > .section-heading { margin-bottom: 0; }
```

This retains the existing grid's 24px desktop / 26px phone top margin instead of adding a second section-header margin.

For an explicit, reusable type contract, consolidate the body-section heading properties under the existing structure:

```css
.section-heading > h2 {
  font-family: inherit;
  font-size: var(--heading);
  font-weight: var(--weight-heading);
  line-height: var(--leading-heading);
  letter-spacing: -.02em;
  color: var(--ink);
  text-align: center;
  text-wrap: balance;
}
```

The existing `.section-heading h2` max-width and auto inline margins can remain. This introduces no new font size or weight. `text-wrap: balance` is already used elsewhere in this site and helps longer section titles avoid a lone trailing word; verify actual phone line breaks.

## Covered section headings after About removal

- Built and shipped at
- Work experience
- Where revenue gets stuck
- Services
- Results
- Recent work with Personio
- How we can work together
- What colleagues say
- Get in touch

The hero h1, three work-panel headings, result numbers, disclosure subheadings and footer/navigation labels have different semantic roles. Keep their existing schema rather than applying this section-title selector to every h2 or every visible label.

## About removal and verification

Removing `#about` also removes `#about-title`; the shared type variables preserve its former visual role for all surviving titles. Root owns the removal and navigation cleanup.

Compare the nine surviving section-title computed-style tuples at 390px and 1440px: font family, size, weight, line-height, tracking and color should match within each viewport. At 320px, check that the new company title and longer section titles fit the reading rail without clipping, and that the company grid retains a deliberate gap below its heading.

## Final implementation review

**Pass. No title-schema blocker found.** The initial recommendations above are now implemented.

- Native `build.mjs`, generated `dist/index.html` and React `CompanyHistory.jsx` all use `header.section-heading > h2#built-at-title` for the existing “Built and shipped at” label.
- `#main .section-heading > h2` now explicitly owns the shared section-title properties through the established variables. It does not select the hero h1, work-panel h2 elements or result h3 elements.
- `.built-at > .section-heading { margin-bottom: 0; }` avoids adding header spacing on top of the existing grid margin.
- Native and React public stylesheets are byte-identical at review time.
- About and its title are absent from the current native page. The supporting browser record reports no remaining About links or collage fields.

### Recorded browser evidence reviewed

Read `docs/work-relevance-browser-checks.json` from the native checkout. Every scenario records all nine surviving titles with one identical computed-style tuple within that viewport:

| Requested width | Appearance | Titles | Size | Weight | Line height | Tracking | Alignment |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 320px | Light | 9 | 22px | 500 | 29.7px | −0.44px | Center |
| 390px | Light | 9 | 22px | 500 | 29.7px | −0.44px | Center |
| 768px | Light | 9 | 24px | 500 | 32.4px | −0.48px | Center |
| 1440px | Light | 9 | 24px | 500 | 32.4px | −0.48px | Center |
| 390px | Dark | 9 | 22px | 500 | 29.7px | −0.44px | Center |

All use `"Plus Jakarta Sans", sans-serif`. All light titles use `rgb(32, 32, 32)`; all dark titles use `rgb(243, 243, 241)`. The record reports no document overflow in these five normal-text scenarios. The browser's client width is smaller than the requested frame width because of its scrollbar; these are recorded viewport scenarios, not physical-device measurements.

This final review directly inspected source and the browser evidence file. It did not perform fresh browser actions or pixel inspection. Public screenshot review remains with root and the visual reviewer.

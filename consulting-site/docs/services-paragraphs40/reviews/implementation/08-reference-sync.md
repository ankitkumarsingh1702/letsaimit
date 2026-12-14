# Implementation 08 — Reference heading synchronization

Copied native `section-headings.js` byte-for-byte into React `reference/section-headings.js`. This removes the stale partial-highlight helper and restores the canonical complete title band, including the lavender Services tone. No production runtime file changed.

Direct Node module assertions compare native and reference `servicesContents` and `servicesSection` using each tree’s own content. Complete output matches for both `pageHeading=false` and `pageHeading=true`: 3,690 bytes for contents and 3,798 bytes for the section. Each mode retains three articles, nine paragraphs and nine highlighted service names. Individual `serviceStory` output also matches for all three categories, and service data is deeply equal.

Read-only comparison found all 27 current reference JavaScript source files, including career artwork, byte-identical to native; `reference/build.mjs` also matches. No other material current renderer differences were found. Historical snapshots were excluded. No build, browser, responsive, commit or publication checks were performed.

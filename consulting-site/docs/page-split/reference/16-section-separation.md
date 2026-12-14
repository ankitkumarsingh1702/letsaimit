# Reference review 16 — Section separation

## Observed reference

The Mia portfolio image separates its narrative, work and experience areas with a stable reading rail, restrained heading hierarchy and occasional fine horizontal rules. The separation comes from alignment and topic changes as much as blank space. Its white canvas is not the portfolio's approved material; retain the existing warm paper instead.

## Current source

Services already uses a compact 24px heading gap and 24px group spacing. Its outer margin/padding is 72px/40px on desktop and 48px/32px on phone. Results still inherits the generic section margin/padding of 128px/80px desktop and 88px/56px phone, while also reserving 38px after its heading. The restored engagement markup currently uses the same generic `.section` class. `pages.css` was referenced by the build but was not yet present in this inspected snapshot.

## Route recommendation

Apply one scoped vertical rhythm to the Services route. Its first section should not inherit an inter-section top margin; later sections can reuse the compact Services separation, with fine rules and a 24px heading-to-content gap. Avoid adding both a large page introduction and another large section introduction.

Keep Results and Personio explanations visible in normal flow. Preserve clear company and engagement boundaries with concise headings, subtle rules and controlled gaps, while retaining 24/22px section headings, 16px item headings and 14px prose. Do not enlarge type or create fixed-height cards to fill space.

This is a reference/source review; rendered browser spacing was not tested.

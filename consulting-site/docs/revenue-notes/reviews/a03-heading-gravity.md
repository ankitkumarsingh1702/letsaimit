# Heading gravity review

No blocking alignment or CSS specificity issue found.

- `revenueSection()` keeps the h2 and short intro in one centered header. The h2 retains auto inline margins; the intro uses `margin: 12px auto 0` and a 34rem cap.
- `#leaks` centers on its parent at every declared breakpoint. Its ID selector overrides mobile `.reading` margins, including the 360px rule, preserving symmetric gutters.
- The divider shares that axis through `left: 50%` and `translateX(-50%)`, with a 680px maximum and symmetric responsive inset.
- Header spacing leaves approximately 47px above the highest badges, or 29px at ≤560px.
- Center alignment is confined to the header; card paragraphs retain start alignment. Heading tokens remain 24/22px; card title/body remain 16/14px. The revenue stylesheet loads last.

Static cascade review only.

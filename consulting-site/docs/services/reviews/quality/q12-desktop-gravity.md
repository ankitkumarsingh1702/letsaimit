# Q12 — desktop gravity and composition

Source review only; no rendered visual pass. Reviewed current `services.js`, `dist/services-editorial.css`, `section-headings.js`, relevant HTML, and inherited sizing rules.

**Needs revision:**

1. **Reading alignment:** `.service-story { text-align:center }` centers category titles and support copy; summary uses centered flex and automatic margins. Only expanded `.category-content` is left aligned. Center the section/artwork mass while left-aligning the reading stack to each column’s shared edge.
2. **Uneven artwork slots:** `.service-art` has a minimum height, not a common resolved height. At default 14px/21px artwork text, Systems’ 42px rail + 28px link + approximately 154px sheet + 54px vertical padding requires about 278px. Strategy and Transformation fit the 264px minimum. Thus Systems’ title/control baseline can sit roughly 14px lower even before wrapping. Establish a shared desktop artwork row height with room for the largest composition.
3. **Transformation depth likely concealed:** `.migration-back-layer` sits inside the main sheet’s expected desktop bounds (31px top/44px bottom and 17px sides, versus the sheet around 27–231px vertically and 9px sides). The opaque foreground sheet can cover it entirely. Offset or enlarge the back layer enough to create visible, meaningful overlap.

**Source strengths:** centered 880px section, equal three-column grid, symmetric 32px gaps, restrained independent paper forms, no enclosing article panel, and distinct price-book/quote-flow/migration concepts. Strategy’s overlapping pricing chip and Systems’ layered documents provide explicit depth. Final optical balance, warmth, and all-open/individual-open composition still require screenshots; CSS alone cannot establish them.

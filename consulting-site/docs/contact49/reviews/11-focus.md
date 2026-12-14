# Focus and controls

Evidence: `contact-editorial.css` defines 3px focus rings with 4px offsets and forced-colors `Highlight`. Fields, submit, and social controls have ≥44px height. The 62% accent field edge calculates 3.64:1 light/4.51:1 dark against its fill (3.41:1/3.95:1 against the surrounding compose surface). `contact.js` initializes `<fieldset disabled>`; CSS hides `.contact-compose` and copy until JavaScript enables it.

Proposal: remove that visibility gate so four fields remain visible initially; preserve focus and border tokens. Size the new copy icon button explicitly to at least 44×44px and retain its accessible name.

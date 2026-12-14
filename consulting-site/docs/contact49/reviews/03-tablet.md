# Tablet/container review

**Evidence:** Native and React `contact-editorial.css` match. `.form-two` stacks only at viewport ≤480px or `contact-utility` ≤12rem; doubling root font raises that container threshold to merely 384px.

**Proposal:** Make the new form ancestor a named inline-size container. Stack `.form-two` at usable content width ≤34rem (544px with 16px root; 1088px with 32px root). Above this, retain equal `minmax(0,1fr)` columns. Give labels/controls `min-width:0`; size inputs at `1rem`. This guarantees stacked fields within the 820px rail at doubled root size. Check 543/544/545px container widths and 32px root across tablet/desktop for wrapping and overflow. Browser validation remains outstanding.

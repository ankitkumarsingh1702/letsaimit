# Phone review — source only

**Evidence:** Both contact CSS copies match. At 320px, `#contact` keeps 24px margins, leaving 272px. Current panel padding, borders and nested compose padding reduce fields to 204px. `.form-two` stacks below 480px; controls use `width:100%` with global border-box sizing and `min-width:0`. Their inherited 14px text misses the 16px brief. Email already allows arbitrary wrapping; the requested email/copy grouping is absent.

**Proposal:** Keep the 272px rail and one surface; remove nested composer padding. Use 16px controls/submit and a 44×44px copy target. Stack Name/Company with a container-based rem threshold for enlarged text. Allow the social row to wrap; make its email group full-width on phones, email `min-width:0; overflow-wrap:anywhere`, and copy `flex:0 0 44px`. Let status wrap below submit without fixed height. Verify 320px and enlarged text after integration. No browser or image inspected.

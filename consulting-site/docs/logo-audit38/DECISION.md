# Company-logo correction after Site v37

User request: correct the Intuit logo and check every company logo.

## Implemented

- Replaced the Intuit favicon with the unchanged current standalone wordmark from Intuit's official press kit. Both career and recommendation placements use it.
- Replaced the Docusign favicon in career, work-strip and recommendation placements with matching official horizontal SVG lockups. Black wordmark on light surfaces; official white wordmark on dark surfaces.
- Kept authentic Personio, Pebl, Salesforce, Slack, Cisco, Gotransverse, Rackspace, KT, Bristlecone and Wipro artwork. The two reviews distinguish byte verification from visual/source verification.
- Adjusted only logo presentation: wide aspect ratios, clearer Bristlecone width, Salesforce minimum width, suitable recommendation tile sizing, and the official white LinkedIn icon for dark appearance.
- Intuit's blue is unchanged. A soft blush recommendation tile prevents a blue-on-dark contrast problem without substituting an older uppercase identity or recoloring the logo.

## Evidence actually collected before publication

- Clean latest remote v37 opened through the supported Sites workflow, commit `eedbd0e8779efe553a7c19d206c592139b028858`.
- Two real read-only reviewers: `/root/logo_identity_a38`, `/root/logo_identity_b38`. The second also independently reviewed the implementation diff.
- Native build and JavaScript syntax check passed.
- React build, both-page markup equivalence and56 shared-file hash comparisons passed.
- Scope check against v37 passed: all non-logo body markup is unchanged; header and hero are exact; Services main is exact;49 unaffected shared files remain byte-identical.
- All15 existing behavior tests passed.
- Actual Chrome iframe measurements:16 cases, two routes × four requested widths(320,390,768,1280) × two appearances. The requested768 case measured767 CSS pixels in this browser. All logo images loaded, their boxes stayed inside the intended containers, and page overflow was0. No extra header menu exists.
- The Intuit recommendation was opened through the existing carousel; it showed Matthew Coates, CAMS,6 of6, with the correct SVG and blush surface.
- One actual phone-layout screenshot was obtained. Subsequent clipped/full preview screenshot requests timed out; do not claim unseen screenshots or physical-device/Safari testing.

Native `dist` includes authored styles, scripts and assets and must be preserved. The temporary audit HTML is removed from production and retained only as `viewport-harness.html` in these docs.

## Final visual follow-up after v38

The public gallery screenshot revealed the Intuit illustration has a dark green SVG canvas even in light appearance. The original blue wordmark needed clearer separation. A small warm-paper backing was added behind only the Intuit logo, with6px vertical and10px horizontal breathing room, leaving the artwork and all typography untouched. The full wordmark asset remains unchanged. This one-selector refinement is included in the final release after v38.

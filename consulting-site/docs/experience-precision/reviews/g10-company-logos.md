# G10 — Company logos: PASS

Native data and built HTML contain exactly 11 company logo images, one per employer, with all referenced assets present locally. Personio uses only `personio.svg`. Cisco uses `cisco-original.svg`, not either retained Webex asset; its SVG title is “Cisco.com Worldwide,” and `cisco-provenance.json` records unmodified geometry extracted from Cisco’s official homepage.

The logo renderer emits image assets, with no typed substitute marks. SVG logo files contain path geometry and no visible text nodes. Every image has explicit HTML dimensions; CSS applies containment and responsive maximum dimensions. Salesforce, Wipro, and Cisco additionally receive explicit width/height boxes, preventing intrinsic-size collapse.

All 13 recorded browser cases report 11 loaded, visible logos across light/dark themes, 320–1440px viewports, and enlarged text. No logo-specific defect found.

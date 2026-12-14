# Services viewport harness

These authored test pages were temporarily served under `/_qa/` by the managed preview. They are retained here only as verification provenance and are excluded from the production `dist` output.

`index.html` frames the production Services page at selected widths. `dark.html` and `large-dark.html` are production-markup snapshots with scripts omitted, the dark theme selected and, for the latter, a 200% root font size. These cases support the measured layout results in `../browser-verification.json`; they do not prove physical-device, Safari or complete assistive-technology compatibility.

Browser reads confirmed visible service content and no horizontal overflow. Local screenshot capture timed out. The published-site visual check is recorded separately in the React export after publication.

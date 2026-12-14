# Desktop width audit

Viewed the supplied reference: central text spans roughly 76% of its width, with 19% annotations reaching both edges. A 1120px stage, 840px prose (75%) and 220px notes reproduce that relationship. The baseline’s 960px paper → 760px section → at-most-480px prose wastes 240px inside the paper per side; 62ch can narrow it further.

For 1280/1703px viewports with an illustrative 15px scrollbar, content widths are 1265/1688px. Equal stage gutters become 72.5/284px; prose gutters become 212.5/424px, versus ≥392.5/604px before. The stage extends 80px beyond each paper edge, safely at both sizes.

Concrete risks: min(84%,60rem) yields 940.8px at 1120px, not 840px—set an explicit 840px cap. Retained pages.css max-width clamps the stage to 880px unless the scoped override wins. Center via the paper’s 50% axis; 50vw would shift it 7.5px toward the scrollbar.

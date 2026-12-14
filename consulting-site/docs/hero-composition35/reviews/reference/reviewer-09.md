# Reviewer 09 — Image Edge Dissolve

Canonical name: `/root/hero35_reference_orchestrator/reference09_image_dissolve`

Viewed paths:
- `/workspace/scratch/ebccf2f20296/upload/image(20261213-134329).png`
- `/workspace/scratch/ebccf2f20296/upload/image(20261213-134836).png`

## Observed facts

The architectural poster centers a stacked headline around an exceptionally large “ONE”; pale buildings rise from its bottom edge. Fine drafting marks support that hierarchy without replacing it. The handshake photograph combines two sleeves, clearly interlocking fingers, and a skyline across the upper half. Its white field extends beneath the hands; the skyline’s pale upper boundary already dissolves toward white. The clasp is the lowest, darkest central feature and therefore carries recognition.

## Recommendations

Center the entire hero’s photo and headline composition, making **PAID** the dominant word. Preserve the approved introductory text verbatim, retain **Let’s talk** and **Services**, remove the advisor badge, and keep PJS’s ivory, plum, and blush palette. Use the handshake/city photograph as the hero’s lower visual foundation.

Keep the original image unchanged. On ivory, try `mix-blend-mode: multiply` inside an isolated image wrapper; white will blend into the ground rather than become transparent. Feather the wrapper’s outer edges with CSS masks, keeping the clasp and fingertip contours fully opaque. Avoid a tight crop through either wrist or the skyline’s tallest tower.

For a dark plum treatment, try CSS inversion plus `screen`, again with masks. Compare readability at the actual display size: preserve the two-hand silhouette and building detail, and avoid a broad fade that erases the fingers. These are proposals, not implemented or tested results.

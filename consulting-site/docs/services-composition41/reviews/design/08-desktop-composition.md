# Desktop composition

Viewed the supplied reference: its central statement occupies roughly four-fifths of the composition, while three peripheral annotations and elbow connectors activate empty corners. The current 960px paper → 760px Services section → 480px prose nesting defeats that relationship.

Use a Services-only, viewport-bounded breakout: `width:min(1080px,calc(100vw - 64px))`, centered on the paper with `max-width:none`. Preserve other section widths. Give each category its own open composition, its label centered above three approved paragraphs, and annotations at upper-left, upper-right and lower-right. Reserve these corners vertically so annotations never force a persistent narrow center column.

Target an 800–860px text field with 16–18px copy and a 75–85ch cap; retaining 12px across that width produces excessive line lengths. Thus “80%” describes broad text presence with a practical reading measure. Use category spacing, restrained highlights and dashed links for separation; extend the ivory surface across this local breakout. Below approximately 1000px, reflow annotation positions.

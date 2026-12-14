# Axis and connector audit

Viewed the actual uploaded reference and read the implementation contract, finished native renderer and stylesheet. Static geometry passes: the 1120px stage follows the paper/main 50% axis; independently centered 840px prose leaves 140px per side. Upper-left, upper-right and lower-right annotations occupy those outer regions, making the expanded width intentional. Their asymmetry cannot shift the category, quotation marks or prose.

The exact top paths run 200→270 and 800→730; the lower path runs 730→800 in a 1000-unit viewBox. They leave the central 46% clear and occupy separate 44px desktop/32px phone rows, outside paragraph and caption rectangles. Quotes remain 48px/40px with 36px/30px line boxes. Auto-height annotation rows and prose allow wrapping to move subsequent graphic rows safely. Phone prose has no additional inner gutter. Root still needs rendered quote-ink clearance and axis measurements; this review makes no browser-verification claim.

# Phone centering audit

Source-only review of `#leaks`; no rendered measurements.

At 320/390 viewports, `.paper` spans the viewport. `#leaks` overrides `.reading` margins, including the ≤360 rule. `calc(100vw - 48px)`, `left:50%`, and `translateX(-50%)` therefore produce symmetric 24px outer margins by CSS arithmetic.

Both widths enter the ≤30rem container rule: one `minmax(0,1fr)` column, 6px inner gutters, and no stagger padding. Surface rotation halves; text remains unrotated. The heading and introduction retain centered text and automatic inline margins.

No fixed-width overflow is evident for current copy. Rotation can protrude beyond the 6px gutters as cards grow taller; rendering is still needed to verify document overflow.

The badge is a 38px circular disk with a 4px rim and subtle shadow: slight raised depth, but no modeled 3D shape.

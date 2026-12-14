# Phone width audit

Viewed the supplied reference. Native CSS now preserves its two upper annotations, central statement, and lower-right note in normal flow.

At 320/390px, stage and prose equal `clientWidth − 32px`: 288/358px without a reserved scrollbar, or 273/343px with an illustrative 15px gutter. Judge symmetry against document content width. Each 44% note is 126.72/157.52px, or 120.12/150.92px respectively; the smallest central gap is 32.76px, exceeding the declared 16px minimum.

Captions are 12px/18px, body 12px/20.4px, categories 16px/24px with 14px below. Auto-height flex rows, `min-width:0`, and wrapping let long captions expand before separate 32px leader/quote rows. Flagged quote overflow during text enlargement; CSS owner corrected decorative quotes to fixed 40px, giving a 30px line box. Essential text remains scalable. Rendered 320px captions and actual quote glyph clearance still require root’s browser verification.

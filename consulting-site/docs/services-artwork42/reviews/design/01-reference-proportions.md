# Reference proportions review

The reference is a single connected composition: a large central passage, three highlighted phrases, and three peripheral filled graphics. Its 1,199px canvas has approximately 32px outer graphic gutters (2.7%); the passage spans about 910px (76%). Crucially, the passage uses roughly 54px text and occupies about 290px vertically. The graphics are broad silhouettes, approximately 224 × 58px, rather than intricate icons. Dashed leaders visually connect specific highlighted phrases to those graphics.

V41 preserves the outer arrangement but reverses the hierarchy. Its 14px passage is capped at 840px inside a 1,120px canvas, so paragraph text has at least 140px internal gutters before page gutters. Meanwhile, two separate illustration rows, captions, and two reserved 44px connector rows consume roughly 250px vertically. The result reads as tiny process drawings above and below a short text block. Leaders terminate in empty space rather than at their associated highlights; the reference’s semantic connection disappears.

## Measurable direction

- Use a desktop composition spanning `min(1200px, calc(100vw - 40px))`. Let prose occupy 92–96% of that width, avoiding the existing 840px cap. This directly reduces the complained-about side space while respecting the requested small type.
- Keep Plus Jakarta Sans at 14px/1.6–1.65 desktop, 12px/1.65 phone; category titles 16px; main heading 24px/22px. Center each category title immediately above its own composition, with 12–16px separation.
- Retain the reference’s three corner annotations, but use simple, broad, filled motifs around 170–210px × 42–52px. Intricate multistage process icons create visual noise at this scale.
- Merge connector clearance into annotation placement. Eliminate both mandatory 44px graphic rows. Use roughly 16–24px leader travel and 8–12px paragraph spacing; target a 280–350px category footprint, depending on wrapping.
- Keep connectors attached to matching highlights where practical. On phones, use 16px page gutters and 100% prose width; allow annotation height to follow content and never obscure or truncate the nine unchanged paragraphs.

Preserve the reference’s visual relationships; do not reproduce its large empty canvas at a quarter of its text size.

# Spacing and compactness review

I inspected the reference image and read BRIEF.md, CANDIDATE.md, baseline/services.md, services-editorial.css and services.js. The image centers one uninterrupted text passage with selective highlights; its spacious chart staging should not become extra vertical space around nine service paragraphs.

Keep the existing 24px title-to-content gap. Use precisely 12px between paragraph rows and 28px between category groups, with paragraph margins reset to zero. A group’s opening inline heading and paragraph must share the same row and 21px line height. Grid gaps make this rhythm predictable without collapsed paragraph margins.

Remove the inherited service-story 28px bottom padding and full-width 1px border: combined with the existing 28px category gap, these currently produce 57px between group content. Also remove phone padding of 24px, the category header’s 20px/18px bottom margin, category-title 4px padding and 2px underline, category-description’s 8px top margin, service-layout’s 20px gap and stacked service-scope’s 8px gap. Replace obsolete list indents and bullet spacing through the paragraph markup. Place any short dashed separator inside the 28px gap without increasing its height.

Preserve page top margins of 44px desktop/28px phone, the 760px outer rail and existing side gutters. Unresolved risk: actual wrapping may enlarge the longest groups; no rendered browser geometry was checked in this review.

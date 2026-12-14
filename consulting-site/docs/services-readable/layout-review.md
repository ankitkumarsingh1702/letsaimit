# Services: compact, always-visible layout

## Request and source findings

The user asked for a cleaner Services section, less empty space between the text and diagram, and service content visible without clicking. This supersedes the previous one-open disclosure pattern.

The previous 880px preview allocated 500px to text, a 40px gutter and 340px to artwork. A 43ch description limit left part of the text track unused. The artwork's 16rem minimum height controlled the preview height while the description occupied only a few lines. Capability content followed below that preview inside closed details elements. The row header also reserved space for a disclosure control.

## Chosen arrangement

Keep Strategy, Systems and Transformation as three sequential groups. Each desktop overview places the group title, introduction and first capability beside a 300px diagram, with a 24px gap. The remaining two capabilities form an equal-width pair below, with 20px between layout rows and 28px between columns. Each capability heading sits above its list.

The content supports this arrangement: every capability has exactly three short bullets. The first capability gives each group a useful introduction, while the remaining pair covers related areas.

| Group | Capability beside diagram | Capabilities below |
| --- | --- | --- |
| Strategy | GTM Strategy | Product & Pricing Strategy; Partner Ecosystem |
| Systems | Salesforce CRM | CPQ & Revenue Cloud; Billing Systems |
| Transformation | Data Migration | M&A Integration; Middleware & Integration |

Putting all three capabilities beside the diagram would leave a tall empty area beneath the shorter artwork. A float would let headings or individual list lines change width at different points as they pass the artwork. The chosen arrangement gives each capability a consistent reading width and uses the full row after the overview.

At a Services-container width of 44rem or less, the introduction and all three capabilities appear in one continuous column before the diagram. The diagram remains at most 300px wide and is excluded from the accessibility tree. The source sequence of meaningful text remains unchanged.

## Content and styling requirements

All nine approved capability titles and 27 bullets remain visible on initial render, in their existing groups and order. The Services renderer uses ordinary content instead of details/summary controls. The section retains its 880px rail, palette, Plus Jakarta Sans, 24px/22px section heading, 16px item headings and 14px supporting copy.

Capability copy uses 1.55 line height and 6px between bullets. The section heading gap, group gap and padding before separators are 24px. Artwork has no forced minimum height. Fine rules and the existing paper treatment provide separation without enclosing service cards.

## Review boundary

This document records the source/layout rationale only. It does not assert browser, screenshot, mobile, theme or enlarged-text verification. Those checks must be recorded separately for this revision; previous evidence for the disclosure layout is historical.

# Vertical separation audit

Code audit only; I actually viewed the new reference and read the finished native renderer/CSS. Category headings precede each composition with 16px desktop/14px phone clearance. Paragraph margins reset to zero; adjacent paragraphs add exactly 12px, overriding global `p+p`. Figure margins and legacy service-name minimum heights are neutralized. Captions retain 5px separation and natural height. The 44px desktop/32px phone quote/leader rows stay outside prose; no fixed essential-text height or absolute overlap was found.

Adjacent articles separate by 20px margin, 1px rule and 20px padding: 41px total. With single-line captions, desktop annotation bands plus both graphic rows contribute 262px per composition. Minor boundary issue: phone `width:44%` removes the 220px cap, yielding a 67.6px schematic at 560px. Use `min(44%,220px)` if 64px is strict. Root must confirm actual proportions and enlarged-text clearance.

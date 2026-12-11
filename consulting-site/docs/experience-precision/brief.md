# Work experience precision revision — 11 December 2026

Active Site: /workspace/sites/dhiraj-mishra-advisory/.sites-checkout
React export: /workspace/scratch/6d3c6cdd8a31/cta-react-export/dhiraj-portfolio-react
Baseline version19 commit032b7116e1bfe0331097f7652d62d57a22d9129f.
Target: #experience > ol, existing work gallery. User provided a definitive detailed career history and asks for that content, exact dates, smaller consistent typography and precise relevant SVGs rather than generic soft paper-sheet artwork.

## Hard contract
- Eleven company entries, reverse chronological. Intuit contains two separately dated positions within its one entry.
- Company title16px (1rem), every other card text14px (.875rem). Exactly two font sizes at all widths. No18px/20px card type. Shared section heading stays24px desktop22px phone.
- Plus Jakarta Sans only. Company weight700; role500; dates/body400; actions600. Dates never become tiny.
- Shared section paper #FAF6F0 / #241F23. Ink #231E20 / #FFF8F5. Existing supplied accent/tint families remain, by company, independent of changed chronological order.
- Preserve5:4 notched media, exact clip path, floating NE disc and body without enclosing card surface. Preserve3/2/1 grid, full-media link, native More about, result navigation and all unrelated sections.
- Replace generic white sheets/cloud with11 distinct, purposeful technical illustrations. No large white/ivory filled planes. Color-tinted surfaces and fine paper grain blend into existing artwork. No emojis, fake customer data, invented metrics, rendered company logos or illegible microtext.
- SVG viewBox0 0 400 320; artwork visible at284px desktop width,260px small phone minimum. Logo band approximatelyx24..300,y20..66; art regionx38..350,y96..272. The lower-right notch must stay free: avoid artworkx>=308,y>=226. Author actual organized paths; crisp strokes, rational alignment, shallow controlled depth, no tilted paper pile.
- Source logos remain authentic local assets. Personio has its own company logo (remove extra LetsAimIt mark from this career entry). Cisco is the employer, Webex the work; an authentic Cisco mark will replace the Webex mark if available.
- Role, employment type, exact dates, location and all supplied material achievements remain reachable in More about. Visible summaries may be concise; preserve complete supplied role titles in expanded detail. No hard-coded duration counters; omit scraped skills counts like+14skills.
- Do not turn supplied locations into new contact or outreach. Do not browse or modify unrelated repositories.
- Source authority: supplied-career.json in this folder. User content is authoritative for dates/roles, no need external verification. Old grouped-period placeholders must disappear from active page.

## Existing art palette by kind
personio #D2ECE0→#D2ECE0 /#186E69
pebl #FFE3A4→#F4AE63 /#A73C24
salesforce #E1C9F7→#B099DC /#613BB2
docusign #B7EAD9→#61A99C /#176460
intuit #47846F→#1D574A /#236442
webex(Cisco) #A85657→#793946 /#895024
gotransverse #FFB49A→#E77663 /#924438
rackspace #FAAB99→#DF6A78 /#99505B
wipro #75A5EC→#3D6FC4 /#27528E
bristlecone #F8D46C→#E4AE56 /#70530C
kt #D2ECE0→#D2ECE0 /#186E69

## Review orchestration
User requests44 artwork specialists (4 per company) and24 guideline specialists. Root handles orchestration in batches of at most3 concurrent subagents, production integration, browser QA, publishing and React ZIP. Each agent gets one bounded responsibility and writes only its assigned scratch artifact. Do not spawn more agents or edit shared production files unless explicitly assigned. Critique must be specific and actionable; no generic praise or speculative warnings. Final output should be concise and identify actual defects or exact changes.

## Locked shared art language (after G03)
Use an8-unit design grid; exterior/connector strokes2.4units, inner divisions1.6units; corner radii4or8. Allfaces colored from the role palette. Depth is a consistent6-unit downward/right extrusion; upper-left lighting. Contact shadow onlydx1dy2stdDeviation1opacity.12. No global scaling, random rotation, paper gradient, whitecloud, fake text bars or genericblankdocuments. SVG implementation will use a common helper API defined in art-contract.md; role authors return only their drawing group, root supplies background/texture/logo/notch. Optional grain alpha.035to.05, seeded; never distorts edges.

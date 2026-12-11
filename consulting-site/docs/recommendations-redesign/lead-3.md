# Recommendations redesign — lead 3

Scope: read-only review of the current `#recommendations` section. Each of the six fresh readers independently inspected `/workspace/scratch/6d3c6cdd8a31/upload/image(20261211-133917).png` using `view_image` and read the current testimonials in `content.js`. No application or browser changes were made. Readers were started with fresh context, without model overrides, with at most two active children at once.

## Exact reader roster

| Reader | Agent task | Distinct review focus |
| --- | --- | --- |
| 13 | `/root/recommendations_lead_3/reader13` | Quote content fidelity |
| 14 | `/root/recommendations_lead_3/reader14` | Honest identity and imagery |
| 15 | `/root/recommendations_lead_3/reader15` | Meaning for a first-time visitor |
| 16 | `/root/recommendations_lead_3/reader16` | Minimal copy and line breaks |
| 17 | `/root/recommendations_lead_3/reader17` | Attribution hierarchy |
| 18 | `/root/recommendations_lead_3/reader18` | Real function mapping from the composer |

## Reader 13 — quote content fidelity

Adapt the reference’s three square images into logo/person selectors above one left-aligned, fully expanded quote; preserve the generous rounded panel and inset Previous/Next toolbar. Render every source quote verbatim, including “single handedly,” “NO defects,” existing ellipses, capitalization, and Darren’s curly apostrophe. Keep complete names and role strings; Matthew’s “CAMS” and Jeff’s “19 workstreams” must remain. Use 14px quote/role text and 16px names. Render all six recommendations in the initial HTML, applying selected-only visibility only after successful JavaScript initialization. The main fidelity risk is copying the reference’s fixed-height text area, which could truncate longer quotes or attributions.

## Reader 14 — honest identity and imagery

The reference’s three evenly spaced, rounded square portraits establish a useful selector rhythm; retain that geometry with each person’s name visible beneath the tile. Company marks should support individual attribution, never imply corporate endorsement. Preserve Neha’s “worked together at Salesforce,” Matthew’s “client at Intuit,” and every complete source role. Darren’s attribution spans DocuSign and Shopify, so initials are safer than a single employer mark. Distinguish Neha and Jeff by name despite their shared Salesforce association. Use existing verified marks or typographic initials, with no invented portraits or individual author links. Keep one LinkedIn recommendations CTA and preserve source excerpts verbatim, including existing ellipses.

## Reader 15 — meaning for a first-time visitor

The reference immediately reads as a composer; the adaptation needs explicit recommendation cues before its three tiles. A visible “Client and colleague recommendations” heading and the existing LinkedIn-excerpts introduction establish meaning. Put each person’s name beside or below their company mark so repeated Salesforce tiles distinguish Neha and Jeff and never resemble a logo gallery. Make the selected quotation the panel’s strongest content, with quotation marks and full attribution directly underneath. Label the inset controls “Previous,” “Recommendation 1 of 6,” and “Next.” Keep the existing “Read all 11 recommendations on LinkedIn” CTA distinct. Without JavaScript, render all six exact quotes as readable stacked quotations.

## Reader 16 — minimal copy and line breaks

Use “Recommendations” for orientation, retain “In their words.”, and consider removing the longer introductory sentence. Match the reference’s left alignment and generous spacing around three square selectors. Keep toolbar labels “Previous,” “1 of 6,” and “Next,” plus the existing LinkedIn CTA. Allow every quote to wrap naturally, particularly Louis’s, Neha’s, Jeff’s, and Darren’s longer excerpts. Do not add truncation; preserve the existing ellipses in Jeff’s and Darren’s quotes. Full role strings need unrestricted wrapping below the author. “Matthew Coates, CAMS” also needs room on narrow screens. Avoid fixed text heights, forced desktop line breaks, and extra “Select a recommendation” instructions.

## Reader 17 — attribution hierarchy

Use the reference’s three squares as company-mark selectors, each paired with a prominent 16px person name; repeated Salesforce marks need Neha Jain and Jeff Pasek visibly distinguished. Keep logos subordinate to people so recommendations do not resemble corporate endorsements. Beneath the left-aligned quote, repeat the selected name and wrap the complete 14px attribution naturally, without added ellipsis. Preserve “Matthew Coates, CAMS,” explicit relationship wording, and Darren Bibby’s DocuSign & Shopify context. Jeff’s program description is context, not a verified job title. Keep attribution above the inset toolbar; reserve that toolbar for navigation, count, and the existing LinkedIn CTA. Without JavaScript, show all six complete quote–attribution pairs.

## Reader 18 — real function mapping from the composer

Retain the reference’s rounded warm panel, three square tiles, left-aligned text, and inset toolbar. Replace portraits with verified company marks plus author names; each tile selects its complete quote and attribution, with clear keyboard focus and selected state. Previous/Next moves through all six recommendations and automatically changes the visible group of three. Show “1 of 6” as status, distinct from the existing “Read all 11 recommendations on LinkedIn” link targeting `contact.recommendations`. Remove close, drafts, add, effects, media modes, microphone, and submit controls. Render all six exact quotes in baseline HTML; enable selection and hide inactive entries only after JavaScript initializes successfully.

## Lead synthesis

The reference is useful for its composition: one generous rounded panel, three square visual anchors, a left-aligned reading area, and an inset control bar. Its composer affordances should become real recommendation functions. Each named selector chooses a full quote; Previous/Next advances through all six and changes the visible group when necessary; the count tracks the selected recommendation; the sole external CTA uses the existing LinkedIn recommendations URL. Selection, text, attribution, and count must update together, with no autoplay.

The most important semantic decision is to make the people primary. Company marks are relationship context. Repeated Salesforce marks need distinct visible names, and Darren’s initials are a defensible alternative to choosing one of his two company associations. Preserve complete source roles beneath the quote; do not convert historical relationship wording or Jeff’s program description into a current employer or title claim. No verified author photos or individual author URLs exist in the supplied source.

Readers differed on the introductory sentence. Resolve this by keeping “Recommendations” explicit and retaining a concise disclosure that these are LinkedIn excerpts. “In their words.” can remain the heading if supported by that orientation. The six displayed excerpts and the existing CTA’s eleven LinkedIn recommendations describe different scopes and should be visually distinguishable.

Use the approved warm palette and Plus Jakarta Sans with heading 24/22px, names 16px, and other text 14px. Let every quote, name, and role grow naturally; no clamping, added ellipsis, or forced desktop breaks. Baseline HTML must contain all six readable quote–attribution pairs. JavaScript should progressively introduce selection only after successful initialization. These recommendations require no changes to the quoted words.

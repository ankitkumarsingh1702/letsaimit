# Revenue-only review decisions

## Scope

The user explicitly clarified: “sirf revenue wala please, work ex ko kuch nahi krna.” This revision changes only `#leaks`, plus its local module, stylesheet and React integration. Any early reference analysis that considered Work Experience is superseded by that clarification. The full Work Experience HTML remains an exact 82,777-byte match, including all eleven company entries. All shared CSS, JavaScript, artwork and career data remain byte-identical to version 21.

## Reference and translation

The supplied 720 × 405 Pinterest image establishes six alternating paper notes, overlapping numbered badges, cream rims, small corner cutouts, fine curved arrows and shallow shadows. Those features carry into the desktop composition. The centered heading, Plus Jakarta Sans, supplied editorial colors and larger readable live text follow the user's portfolio requirements.

The notes are taller and their stagger is proportionally shallower than the reference because the approved explanations use a readable 14px size. This is a faithful responsive adaptation, not a pixel-identical screenshot reproduction. On phones the notes form one vertical sequence; arrow artwork is removed below the six-column layout so it cannot imply a wrong reading order.

## Concrete review findings resolved

| Finding | Resolution |
| --- | --- |
| Old revenue titles/body inherited 18px/16px while other revised content used smaller type | Local 16px title and 14px body/badge roles; no global token edits |
| Mixed weight decisions | Named title weight of 600, body weight of 400 |
| Long fifth title occupied three desktop lines | “System changes lose data” fits two and identifies the actual problem |
| Desktop paragraph endings stranded one word | `text-wrap: balance`; ten normal-size widths show no final single-word title/body lines |
| Fixed badge geometry could collide when text is enlarged | Badge size, border, offset and top padding use rem units; no collision at doubled root text |
| Plum focus outline on the rose note had insufficient contrast | Quote note gets a local white focus outline, 4.519:1 against its face |
| Hidden explanations weakened first-visitor understanding | All six native disclosures start open; Enter/Space can still collapse or reopen them |
| An early copy review suggested deleting “customer value” | Rejected; all six approved explanations and their financial meaning are preserved |
| Arrows could be read as a process | Intro explicitly says “Six problems”; arrows are decorative and hidden from assistive technology. Their reference shape is retained on desktop |
| QA harness could accidentally enter the release | Removed from the native artifact and excluded from the React ZIP |

## Evidence and limits

Native and React builds pass. The prerendered React body matches native markup, with 42 exact asset/stylesheet checks and eight passing existing behavior/hydration tests. Fourteen controlled browser cases cover ten normal widths, two dark widths and two enlarged-root-text widths. Public version 22 was checked through live DOM and fresh desktop/phone screenshots.

All normal-size cases have centered headings, contained copy, no icon collisions and no horizontal document overflow. At 320px with doubled root text, every revenue descendant remains inside the viewport and all badges clear the headings. An unchanged whole-page overflow outside this section is recorded rather than silently changing another section. At that extreme enlargement, readable text takes priority over avoiding a final single-word line.

These checks use Chromium, not physical phones or Safari. Dark mode was checked through live controls, computed colors and contrast calculations; no public dark screenshot was captured. No pixel-difference comparison is claimed.

No generated raster artwork was needed. Live text, CSS paper surfaces and precise decorative vector icons preserve legibility and editability. The optional additional 32 image-creation specialists were therefore not used.

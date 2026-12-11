# Work strip design review

Scope originally covered `#main > div.work-strip > div`; user steering added `#main > div.reading.built-at`. Both are bounded targets in Dhiraj Mishra’s consulting portfolio. Repository is read-only for this team; root owns implementation and publication.

Reference inspected by design lead: `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-175915).png`.

## Initial synthesis

The reference uses portrait panels (roughly 170 by 370 pixels, width/height about 0.46), narrow 10-pixel gutters, aligned top and bottom edges, small corner radii, and connected device imagery across adjacent panel windows. A large quiet header zone keeps concise headings separate from the illustrated lower portion. Partial panels at either outer edge imply continuation.

Adaptation: portrait panels about 270–290 by 470–500 pixels; gutters about 12–14 pixels; subtle blue-white fields with dark navy headings in Plus Jakarta Sans; a concept workstation panorama across the lower 60%; real HTML headings and approved result claims; careful clipping at the outer boundary. Generated imagery must be framed as concept artwork, not actual client software.

## Specialist roster and findings

The following roster records actual spawned specialists as they report. Twelve reference-focused specialists precede three implementation reviewers.

### 1. Reference geometry — `/root/work_strip_design_lead/reference_geometry`

Directly inspected 736 × 552 reference. Row spans y≈92–462 (370 pixels tall), full panels ≈170 pixels wide, 9–10-pixel gutters, 10–12-pixel corner radii. Use equal portrait panels and shared edges; short top-aligned headings; one connected lower scene rather than centered independent mockups. Geometry risk: isolated mockups lose the continuous composition.

### 2. Aspect ratios — `/root/work_strip_design_lead/reference_aspect_ratios`

Confirmed reference width/height ≈0.46. Proposed desktop panels 190–205 × 410–445 within a 960-pixel paper area, mobile 238–270 × 515–585 with neighboring preview. Shared artwork and crop positions should scale together; typography stays readable, gutters around 10–12 pixels. Synthesis qualification: desktop panel count may require wider panels because this portfolio has three approved case links; preserve portrait character without manufacturing extra cases.

### 3. Panel gaps — `/root/work_strip_design_lead/reference_panel_gaps`

Gutters are 5–6% of the reference panel width. For roughly 280-pixel panels: 16-pixel desktop gap/radius, 12-pixel mobile gap and 14-pixel radius; no border or an extremely light blue 1-pixel border. Clip each panel to its rounded shape. Avoid thick outlines or wide gaps that make separate cards out of the continuous composition.

### 4. Crop and side clipping — `/root/work_strip_design_lead/reference_crop`

Reference outer cards clip at both viewport edges; one laptop spans rounded panels at a consistent height, and its base runs beyond their common lower edge. Use a shared coordinate system for the panorama and clip through rounded panel windows. Do not `cover`-fit each panel independently. On phones preserve device scale in the horizontally scrollable strip instead of shrinking the entire wide panorama to the viewport.

### 5. Visual rhythm — `/root/work_strip_design_lead/reference_rhythm`

Equal panels align top/bottom edges, while the connected lower visual band creates continuity. Use consistent company-name, title and metric zones with 24–32-pixel inner padding. One metric per case, aligned vertically. Keep Salesforce/Slack labeling and context concise so its longer name does not disturb the baseline or collide with imagery.

### 6. Typography — `/root/work_strip_design_lead/reference_typography`

Reference alternates one larger opening headline with smaller centered feature statements; imagery owns most of the panel. Specialist proposed 11-pixel company labels, 26–28-pixel headlines, 36–40-pixel metrics and 14-pixel explanations. Lead synthesis favors root’s quieter three-size scale (14-pixel labels, about 22-pixel headings, 24-pixel results) to blend into the existing editorial typography and avoid oversized metrics. Keep texture faint beneath all live text.

## Root direction received after first six reviews

Exactly three existing case anchors; 280–300-pixel portrait panels; 12–14-pixel gaps; live company labels, headings and metrics; one generic laptop/phone/tablet panorama without logos or fake client data, clipped in a shared coordinate system; CSS scoped to `.work-strip > .work-track`; desktop three columns and native phone swipe with neighboring-panel cue. Root will supply rendered screenshots before the last three design reviews.

## Panorama inspection

Design lead directly inspected root’s generated panorama at `/workspace/scratch/6d3c6cdd8a31/generated_images/exec-3a009b96-5a9b-4b74-854c-ee23efc0ed31.png`; root confirmed native dimensions of 1983 × 793 after optimization. The laptop spans the center, phone sits left, tablet right; device screens use abstract bars, arrows and forms with no legible client content. Blue/near-neutral material fits the site. At approximately 928-pixel rendered width the image is roughly 371 pixels high; reserve distinct text and image zones while clipping the lower image as needed.

### 7. Material and texture — `/root/work_strip_design_lead/reference_material`

Inspected reference and proposed panorama. Reference feels airy/frosted; panorama adds metallic hardware and fibrous blue paper. Match upper panel fill to the panorama with a roughly 50–70-pixel fade at the image start; echo grain lightly above but avoid double-graining the image; use minimal panel shadow because device contact shadows already give depth. Watch for a flat-white text zone and textured image zone appearing disconnected.

### 8. Blue palette — `/root/work_strip_design_lead/reference_blue_palette`

Inspected both images. Reference relies on pale surfaces and strong dark text; panorama already supplies blue/navy and small lavender accents. Suggested panel fill `#EAF4FB`, headings `#143553`, labels/support `#2463A6`, with explicit text colors in both themes. One consistent panel palette will preserve shared-image continuity; inherited dark-theme white text is a specific risk on pale panels. Values were visual recommendations, not sampled colors or computed contrast results.

### 9. Connected imagery — `/root/work_strip_design_lead/reference_connected_imagery`

Inspected both images. Use one shared image width `W = 3P + 2G`, where `P` is panel width and `G` gap. Each panel’s image copy has identical dimensions and offset `-i(P + G)`; bottom alignment stays shared. Laptop bezel, header, rows, hinge, base and ground shadow should continue at exactly the same vertical positions. Avoid independent `cover` or centering rules. Use the actual source aspect ratio rather than a rounded ratio in implementation.

### 10. Plain copy — `/root/work_strip_design_lead/reference_plain_copy`

Inspected reference. Proposed two-line headings match its brevity; repeating “in less time” for orders and quotes is clear. Specialist preferred a narrower middle headline, “Invoice contracts / on Salesforce,” over “Billing on / one platform.” Lead synthesis: the current approved source already says “One billing platform,” so this is an optional precision improvement rather than a mandatory factual correction. Required qualifiers remain average partner order cycle, invoice contracts migrated onto Salesforce Billing, and time-to-quote. Dollar amount is not revenue or savings.

## Final review

Published v12 screenshots were supplied after the reference checkpoint. The design lead directly inspected `/workspace/scratch/6d3c6cdd8a31/work-sections-published-desktop.png` (1440 × 2400) and `/workspace/scratch/6d3c6cdd8a31/work-sections-published-phone.png` (390 × 2300), and read the native source and recorded browser/scope evidence. Individual final specialist findings are recorded below.

### 11. Mobile sequence — `/root/work_strip_design_lead/reference_mobile_sequence`

Completed after interruption/resumption. Actually inspected both references and the panorama. Work strip: retain DocuSign → Salesforce/Slack → Pebl order; 300-pixel maximum panels, 14–16-pixel gaps, 20–24-pixel initial inset and next-panel preview. Built-at: heading → compact mosaic → readable additional names; preserve staggered squares, central actual portrait and faded perimeter, but drop large empty margins and profession badges. On phones use at most three meaningful tiles across. Actual rendering still pending.

### 12. Brand accuracy — `/root/work_strip_design_lead/reference_brand_accuracy`

Completed after interruption/resumption. Actually inspected both references and panorama. Work strip: abstract interface content remains concept art, with nearby disclosure; keep client labels/results outside generated imagery. Preserve average order-cycle scope, invoice-contract migration value and faster time-to-quote. Built-at: company marks around Dhiraj imply professional relationships, so retain existing approved “Built and shipped at” framing and avoid endorsement claims. Use actual portrait and approved logo assets at correct proportions; ghost tiles are decorative and names remain at least 14 pixels.

## Second reference: built-at lattice

Design lead directly inspected `/workspace/scratch/6d3c6cdd8a31/upload/image(20261210-181327).png`. The reference is a centered 3/4/5/4/3 staggered lattice: square cells, roughly 10% gutters, about 25% corner radii, solid central tiles and dashed ghost tiles fading at the edges. Proposed adaptation: about 520–560 pixels wide on desktop, 88–96-pixel cells, 10–12-pixel gaps and 22-pixel radii. Place Dhiraj’s actual portrait in a central blue-accent cell and existing Salesforce, Slack, DocuSign, Intuit and Pebl marks in surrounding cells. Use pale blue paper/navy instead of importing the dark green slab. Put the four additional approved names beneath in a centered, wrapping 14-pixel list. On phones use 64–68-pixel cells and 8-pixel gaps, remove outer decorative cells and keep all six meaningful cells. Main company names may move to a readable caption/list beneath the graphic instead of being squeezed into small cells.

All twelve original reference specialists must inspect the second reference. Specialists 11–12 completed both together; follow-up reviews by 1–10 are recorded below as they finish. No new specialists are created for this added reference.

### Built-at follow-up reviews

1. **Geometry:** Actually inspected second reference. Confirmed 3/4/5/4/3 cells, about 10% gaps, half-cell row offsets and 28% corner radii. Suggested 108-pixel cells with 12-pixel gaps in 600-pixel desktop area; phone reduces to a 2/3/2 silhouette with 80–104-pixel cells and names below. Lead synthesis keeps desktop footprint nearer 520–560 pixels if the section feels too tall.
2. **Aspect ratios:** Actually inspected second reference. Grid itself is roughly square; portrait fills its square, logo marks occupy 55–70% with native proportions. Mobile should remove outer ghost cells rather than shrink a five-column grid; readable labels move below. Full five-column scaling would make wordmarks too small.

3. **Panel gaps:** Actually inspected second reference. Gap about 10% of cell, corner radius about 26%, alternating rows offset by half the tile-plus-gap pitch. Occupied cells can use faint 1-pixel solid blue borders; ghost cells use dashed lines at about .24 near the center/.10 outer opacity. Reduce decorative cells before shrinking meaningful content.
4. **Crop:** Actually inspected second reference. Fade only the decorative outer layer; do not mask company marks or portrait. Portrait crop preserves hairline, eyes and chin; logos use `contain` with padding. Phone may remove ghosts and reflow real tiles. Lead retains the 2/3/2 compact pattern rather than the specialist’s optional two-column fallback because it more closely preserves the reference silhouette.

5. **Visual rhythm:** Actually inspected second reference. Center the portrait as the strongest visual anchor; balance the outer silhouette while the five marks distribute asymmetrically. Keep equal cells/gutters and lower-contrast ghosts. Mobile 2/3/2 works with six meaningful cells plus one ghost. Avoid name collisions; names below the composition are preferable to squeezed inter-row labels.
6. **Typography:** Actually inspected second reference. Plain captions should replace profession badges/pointers; separate company captions stay at least 14 pixels and wrap at whole names. Specialist proposed 36–40-pixel section heading, but lead rejects that scale as inconsistent with the restrained portfolio; retain the existing eyebrow/section-label role unless root has a specific composition need.
7. **Material:** Actually inspected second reference. Pale-blue/ivory paper surfaces and thin blue edges for real marks; same material with stronger border emphasis for the portrait. Ghosts have faint blue dashes and barely visible shading; page grain continues through the composition. Avoid glossy bevels, heavy hatching and strong shadows.

8. **Blue palette:** Actually inspected second reference. Proposed paper canvas `#FCFCFB`, pale-blue company tiles `#F0F5FA`, blue outlines around .25 opacity; portrait stays natural color and full opacity. Ghost outlines near .12 opacity fade outward. Keep official mark colors; avoid several saturated tiles competing with the portrait. Dark mode can use muted blue surfaces with pale logo backplates where necessary; these are visual recommendations, not measured contrast claims.
9. **Connected imagery:** Actually inspected second reference. Connection comes from proximity and repeated cells, not arrows, paths or chronological sequencing. Center rows on a common axis and offset alternating rows by half tile pitch. Balance logo optical weight rather than enforcing the same bounding box. Overly prominent ghosts could look like missing content.

10. **Plain copy:** Actually inspected second reference. Keep “Built and shipped at” and approved relationship framing. Use two plain name groups beneath the graphic: Salesforce · Slack · DocuSign · Intuit · Pebl, then Personio · Cisco Webex · Rackspace · Korea Telecom; names at least 14 pixels. Omit profession bubbles, endorsement wording and invented company totals. Optional portrait label is only “Dhiraj Mishra.”

## Reference checkpoint

All **12 actual design reference specialists** completed inspection of **both** supplied references. Specialists 11–12 completed both after resumption; specialists 1–10 completed genuine follow-up turns for the second reference. No replacement or extra specialist was created. Three remaining specialists (13–15) will review actual source/rendered screenshots of both bounded implementations after root supplies them.

### Consolidated implementation guidance

- Work strip: exactly three original result anchors; portrait panels with narrow gutters, quiet live-text zone and one continuous lower panorama; restrained blue paper; concept-art disclosure; precise metric scope.
- Built-at: existing “Built and shipped at” framing, actual central portrait, five existing brand marks, pale blue paper lattice with quieter decorative ghosts, original nine names visible at 14 pixels or greater.
- Desktop lattice: approximately 520–560 pixels wide, 96-pixel cells, 10–12-pixel gaps, 24–26-pixel radii, 3/4/5/4/3 silhouette. Phone: compact 2/3/2 silhouette, about 80-pixel cells and 8-pixel gaps; remove ghosts first and move company names beneath.
- Scope remains the two specified DOM targets. No claimed inspection of finished browser renders has occurred at this checkpoint.

## Published implementation reviews

### 13. Visual fidelity and material — `/root/work_strip_design_lead/implementation_visual_material`

Directly inspected both references and both published screenshots. **Pass; no scoped visual blocker.** The work strip preserves tall rounded panels, narrow gutters, centered headings and one continuous laptop scene across all three desktop panels. Phone captures retain the shared panorama around the centered billing story. Pale blue surfaces, fine borders, paper and dark device frames blend consistently. The built-at section reproduces the staggered diamond with a central actual portrait, surrounding real marks and progressively quieter ghosts; phone correctly reduces the perimeter. Peripheral outlines are deliberately subtler than the dark reference. This reviewer did not perform interactions or inspect additional viewports.

### 14. Phone readability and spacing — `/root/work_strip_design_lead/implementation_phone_readability`

Directly inspected both references and both published screenshots; also read CSS and browser/interaction JSON. **Pass; no observed scoped phone blocker.** At the captured 390-pixel width the Salesforce/Slack label, two-line headline, unbroken metric and supporting caption are readable and separated from art. Neighboring panel slices provide the horizontal-scroll cue. Five logos and the portrait fit; all nine names remain readable, with Korea Telecom on its own centered line. Nonblocking observation: adjacent slices reveal little text, so discovery relies on recognizing the carousel; one remaining phone ghost cell is subtly asymmetrical. Reported JSON supports keyboard scrolling and visited destinations, but the reviewer did not perform those actions. Numeric requested width 390 has client width 371 in that browser record; screenshot size and measured-client width are distinct evidence.

### 15. Final composition and brand accuracy — `/root/work_strip_design_lead/implementation_composition_brand`

Directly inspected all four images, scoped `dist/index.html` markup, scope JSON and interaction JSON. **Pass; no composition or brand-integrity blocker.** Equal desktop panels align headings/metrics around one connected device scene; phone gives the central story room and shows its neighbors. All three summaries preserve their destination meaning: average partner order cycle, Slack invoice contracts migrated and faster time-to-quote. The visible “Illustrative screens” note appears in both captures; generic screen shapes do not fabricate client software or testimonials. Built-at uses the existing Dhiraj portrait, five existing marks and all nine original names under the unchanged relationship heading. Reviewer did not perform browser clicks or independently verify the underlying business metrics/employment relationships.

## Final design outcome

**Pass for both bounded sections. Exactly 15 distinct design specialists completed their assigned work.** The twelve reference specialists each inspected both user references; the three final specialists each directly inspected both references and both fresh published screenshots. The design lead also directly viewed both published screenshots. No further application change is requested by this review.

Review release supplied by root: saved version 12, published commit `0dd89a13a9921179ffaf47ee4ab2967769ee18ce`, deployment reported successful. The review did not republish or modify application source.

### Evidence and limits

- Direct visual evidence: published desktop 1440 × 2400 and phone 390 × 2300 PNG captures listed above. These show the light appearance and one centered phone strip state; dark appearance, swipe feel and alternate scrolled phone panels were not directly seen by this design team.
- Read-only supporting evidence: native `dist/index.html` and `dist/style.css`; `docs/work-sections-browser-checks.json`; `docs/work-sections-interactions.json`; `docs/work-sections-scope-check.json`.
- Thirteen recorded numeric scenarios cover requested widths 320–1440, two dark-appearance scenarios and two 200% root-text scenarios. The record reports fitted card copy, aligned panoramas, images below copy and contained company tiles/names throughout. Requested viewport widths differ from client widths in those records; the review does not collapse these into one measurement.
- Recorded interactions report visible keyboard focus, all three result destinations visited, first/last cards reachable and keyboard scrolling. These are supporting records, not firsthand interactions by the final design specialists.
- At 200% root text the record flags document-level overflow while the revised targets remain contained; `docs/work-sections-design.md` attributes that overflow to the unchanged page outside these targets. The review does not claim the entire site is free of enlarged-text overflow.
- Scope record reports unchanged HTML outside the two targets, original stylesheet retained as an exact prefix, existing JavaScript/assets preserved, three result targets preserved and all nine company names retained. Final design review did not independently reproduce that comparison.
- Minor visual observations do not block completion: phone neighboring slices reveal little text, and the single phone ghost tile introduces a small intentional asymmetry. Faint desktop ghosts are softer than the supplied dark-green reference so they sit quietly on the portfolio paper.

# Typography and alignment review — Dhiraj portfolio

Reviewed 13 December 2026. Scope: the whole Home hero and eight main section/page titles, with the approved consulting content and all other section bodies preserved.

## Actual participation

**8 distinct reviewer agents + 1 typography/alignment orchestrator.** Four sequential waves, with no more than two reviewer children active at once. Every listed reviewer returned a completed source review. This record does not count root implementation, the separate image-review track, or earlier project reviews.

| Reviewer agent | Assigned responsibility |
| --- | --- |
| `/root/type_alignment_orchestrator/desktop_size_review` | Font sizing: desktop |
| `/root/type_alignment_orchestrator/phone_size_review` | Font sizing: phone/enlarged text |
| `/root/type_alignment_orchestrator/native_cascade_review` | Inconsistency: native cascade |
| `/root/type_alignment_orchestrator/react_role_parity_review` | Inconsistency: native/React alignment |
| `/root/type_alignment_orchestrator/hero_gravity_review` | Centering: hero |
| `/root/type_alignment_orchestrator/home_title_gravity_review` | Centering: Home titles |
| `/root/type_alignment_orchestrator/services_title_gravity_review` | Centering: Services-page titles |
| `/root/type_alignment_orchestrator/mobile_wrap_gravity_review` | Centering: narrow-phone wrapping |

## Evidence and limits

The reviewers inspected the actual native checkout at `/workspace/scratch/ebccf2f20296/dhiraj-portfolio/.sites-checkout` and the separate React export at `/workspace/scratch/ebccf2f20296/react-work/dhiraj-portfolio-react`. Relevant files were `build.mjs`, `section-headings.js`, `dist/hero-editorial.css`, `dist/section-headings.css`, the loaded section styles, and matching React components/public styles.

Reviewers making aesthetic judgments directly inspected the supplied image `image(20261213-112604).png`. Source/parity-only reviewers made no aesthetic or screenshot claim. This track did not edit production source, run builds or tests, operate Browser, or publish anything. The audit file is the orchestrator's intermediate output.

Root supplied separate browser observations: desktop viewport1703px, hero600px wide and computed H1 at44px; Home section titles24px/600 with matching centers. Root later reported a390px iframe viewport with H1 at32px, all eight main titles22px/600, and document scrollWidth equal to clientWidth371px. Those are root observations, not new measurements by this team. Reliable post-change screenshots and enlarged-text acceptance were not established by this track.

## Agreed typography contract

| Role | Desktop | Phone | Weight | Scope |
| --- | --- | --- | --- | --- |
| Hero promise |44px|32px|800|Two live-text bands|
| Main section/page title |24px|22px|600|All eight titles|
| Hero offer sentence |16px|16px|400|Home hero only|
| Hero role/action label |14px|14px|500/600|Role and CTA controls|
| Existing item/support text |16px/14px|16px/14px|Existing roles|Outside this revision|

The local Plus Jakarta Sans family remains shared. Rem-based sizes and automatic text height support enlarged preferences. No reviewer established a need for arbitrarily larger main headings or a smaller phone H1.

## Findings and disposition

1. **Meaningful phone risk:** the initial retained equal-two-column CTA grid could squeeze its labels at200% root text. The phone reviewer identified this; root reported applying content-responsive `repeat(auto-fit,minmax(min(100%,7rem),1fr))` stacking while retaining48px minimum height. Final enlarged layout remains root's browser gate.
2. **Title treatment evolved during review:** the early draft had full capsule padding that grew with text enlargement. Root replaced it with quiet lower-third underlays and small symmetric padding. Subsequent centering reviews support this calmer treatment.
3. **Minor cascade observation:** the common title rule's `max-width:100%` overrides the older Services h1's560px cap. It does not displace the short present title. Final root source retains the shared h1/h2 max-width100% and adds a more specific Services h1 rule, max-width:min(100%,560px), preserving both multiline bounds and the original reading measure. This observation is resolved.
4. **No active selection-frame residue:** legacy selection CSS remains as historical code, but neither generated route contains the old selection-frame/handle classes. The new hero's last-loaded rule suppresses legacy headline pseudo-elements.
5. **No native/React role drift found:** the scoped hero/title CSS and helper matched byte-for-byte at the parity read; text, heading semantics and stylesheet order were aligned. Root must keep later fixes synchronized.
6. **Normal-phone line wrapping requires real measurement:** source permits balanced wrapping, but390px overflow data alone cannot prove320px line counts. Primary phrases to inspect: “Recent work with Personio”, “Where revenue gets stuck”, “From first lead”, and “to paid invoice.” Do not force nowrap or clip enlarged text to avoid wraps.
7. **Rejected out-of-scope recommendation:** two reviewers initially read16px as a required size for every section introduction. The approved project baseline and task scope retain14px supporting section text; the16px offer sentence is the hero role. One reviewer corrected its final result after clarification; the final mobile review's similar suggestion is explicitly excluded from accepted recommendations.

## Reviewer results

### 1. Font sizing: desktop

Agent: `/root/type_alignment_orchestrator/desktop_size_review`

Retain44/800 hero,24/600 titles,16px intro and14px labels/actions. CSS ratios are1.83 hero/title and1.5 title/intro. Shared renderer and cascade are consistent. No source fix identified.

### 2. Font sizing: phone/enlarged text

Agent: `/root/type_alignment_orchestrator/phone_size_review`

Retain32px H1 and22px titles without shrinking. Identified CTA two-column risk at200% root text; root adopted content-responsive auto-fit min7rem stacking. Original title-band em padding grew too large at200%; root replaced full capsules with slim underlays. Role-label bounds/collision remains a browser check.

### 3. Inconsistency: native cascade

Agent: `/root/type_alignment_orchestrator/native_cascade_review`

Current high-specificity rules win prior typography. Both pages use editorial-title-band; historical selection-frame classes have no live matches. Hero CSS loads last and disables legacy pseudo-elements. Current theme mappings and24/22w600 title role consistent. No correction.

### 4. Inconsistency: native/React alignment

Agent: `/root/type_alignment_orchestrator/react_role_parity_review`

Relevant hero/title CSS and title helper were byte-identical. Markup wording, heading hierarchy, aria-labelledby targets and stylesheet order agree. Existing section intro14px remains in scope baseline; only hero intro is16px. No parity issue.

### 5. Centering: hero

Agent: `/root/type_alignment_orchestrator/hero_gravity_review`

Reference inspected directly. Common axis for64px portrait,528px desktop bands,464px intro max and352px CTA pair is sound. Small upper-right role label may be balanced by centered portrait/left primary action; do not shift the whole hero. Auto-fit CTA and natural height support enlargement. Needs final rendered optical check.

### 6. Centering: Home titles

Agent: `/root/type_alignment_orchestrator/home_title_gravity_review`

All four titles use text-only band spans and shared scoped centered typography. Symmetric section rails, including leaks'50%/translateX centering, do not introduce drift. Underlay horizontal insets and padding symmetric; slight-.7degree rotation preserves midpoint. Multiline underlay is one low band across whole span; no source reason to change.

### 7. Centering: Services-page titles

Agent: `/root/type_alignment_orchestrator/services_title_gravity_review`

All four titles share760px rails, symmetric mobile gutters and centered wrapping. Found that new shared max-width100% overrides the original Services h1max-width560px because of specificity. Current short title is centered; optional narrow restoration uses max-width:min(100%,560px) on a sufficiently specific Services h1 selector.9service scopes/27bullets remain open. Underlay occupies lower third of a whole multiline title; text stays centered.

### 8. Centering: narrow-phone wrapping

Agent: `/root/type_alignment_orchestrator/mobile_wrap_gravity_review`

Confirmed32px/800 phone hero and22px/600 main titles, balanced natural wrapping. At320, inspect Recent work with Personio, Where revenue gets stuck, From first lead and to paid invoice. Prefer balanced phrase splits rather than fixednowrap. Generic <360px section gutters20px differ from hero/Services/contact24px but are individually symmetric. Reviewer’s suggestion to raise section intros to16px is outside approved scope and rejected by orchestrator; existing14px remains intentional.

## Root follow-up after review

Final correction from root: the Services h1 constraint is restored with a more specific max-width:min(100%,560px) rule while the shared h1/h2 max-width100% remains for safe multiline wrapping. Root also reported that its scoped-preservation check found a whitespace-only JSX boundary between the CTA links and was adding the explicit newline to match native markup. That is a verification follow-up, with no visible wording change; this track does not claim the subsequent test has passed.

## Overall conclusion

Current shared typography and centering are coherent from source and the root-provided geometry. Keep the compact44/32 and24/22 scale. The source review does not certify screenshot fidelity, device coverage, Safari, forced-colors rendering or a completed200% browser pass. Root's remaining responsive and behavior checks determine final acceptance.


## Final root validation supplement

After this source review, root measured the production routes at320,390,1280px and a767px actual tablet viewport, including320px dark appearance with200% root text. Normal320px hero phrases stay intact after reducing band side padding to8px; the32px font is unchanged. Enlarged text wraps freely and CTAs stack with no horizontal overflow. Native/React preservation passes for both routes and49 shared assets/styles. These are root-supplied results, not browser work by this review track. See the current browser-layout.json for the full evidence boundary.

# Header and hero CTA revision — 10 December 2026

## Scope

This revision changes the site header and the action group beneath the hero introduction. The approved title, introduction, portrait, service descriptions, results, testimonials and all other sections remain unchanged. A canonical markup comparison against source commit `677b9023bf934ded0f8b25d1a2d0eba5a4aeea39` verifies this boundary. Existing copy, contact, appearance and disclosure behavior is preserved, with native header-menu dismissal added.

## Reference translation

The header reference is [Blabb Studio](https://www.blabb.studio/), specifically `body > div.page-wrapper > nav > div.nav-container`, and the user's supplied header screenshot. The inspected live composition uses a left wordmark, a contact ribbon attached to the top edge, a separate menu control, broad space between the two sides, and a thin bottom rule.

Within the existing 960px paper canvas, the revision uses the Dhiraj Mishra name, the existing blue palette and Plus Jakarta Sans. The header stays in the page's normal reading flow. Its background is transparent so the paper surface continues through it. The ribbon's V-notch is decorative CSS; the anchor itself retains its complete hit area and keyboard focus treatment.

The hero CTA draws on the earlier graph-paper reference's blue outlined capsules. Existing page grain continues behind it, with a very fine static grain on the primary action only. No new image, emoji, mascot, font or unrelated color is introduced.

Additional action-hierarchy references reviewed:

- [Notion](https://www.notion.com/): compact primary and secondary actions following a short value statement.
- [Linear](https://linear.app/homepage): short, task-oriented entry labels.
- [GOV.UK button guidance](https://design-system.service.gov.uk/components/button/): action-specific wording and a clear distinction between primary and secondary actions.

## Copy and destinations

| Role | Visible text | Destination |
| --- | --- | --- |
| Header identity | Dhiraj Mishra | Home / top |
| Header ribbon | Talk / to / Dhiraj | Contact section |
| Primary hero action | Discuss your project | Contact section |
| Secondary hero action | Explore services | Services section |
| Supporting context | Based in Bengaluru | Noninteractive text |

The contact wording does not promise calendar booking. The existing form prepares an email draft for the visitor to review and send.

## Shared typography and material

| Role | Desktop | Phone | Weight |
| --- | --- | --- | --- |
| Header wordmark | 28px, one line | 20px, two deliberate lines | 800 |
| Ribbon words | 16px; joining word 14px | 14px | 800; joining word 500 |
| Header menu links | 16px | 16px | 500 |
| Hero actions | 14px | 14px | 500 |
| Location and menu tools | 14px | 14px | 400 |

Every role uses the bundled variable Plus Jakarta Sans font. Dimensions expressed in rem grow with text preferences. The ribbon uses the existing `--blue` token: `#2463a6` in light appearance and `#91bff1` in dark appearance. Ribbon text is white in light appearance and `#172b42` in dark appearance. The same composition is retained in both appearances.

## Spacing and behavior

At the normal font size, the header bar is 96px on desktop and 76px on phones, plus its thin border. Its ribbon is 96×116px on desktop and 72×92px on phones. The wordmark and menu align with the established page rails.

The hero action group sits 32px below the introduction on desktop and 28px on phones. Desktop actions have a 22px gap. Phones use a centered stack with an 8px gap. The location follows with 10px of separation. At enlarged text sizes, the action row may wrap so both labels remain readable.

The primary action has a 48px minimum target, the phone secondary has 44px, and the menu toggle has 44px. The menu uses a native disclosure, works without JavaScript, and gains Escape, outside-click and destination-selection dismissal when JavaScript is available. Escape restores focus to the toggle. Selecting a section continues keyboard navigation at that destination. Appearance switching stays available within the menu.

Hover effects do not change component dimensions. Reduced-motion preferences suppress transitions and movement. Forced-colors rules use system colors. The top-attached ribbon has an inset focus indicator so the viewport does not crop its top edge.

## Verification

See `header-cta-verification.json` for rendered browser measurements and interaction results. See the React export's preservation and interaction reports for matching markup, byte-identical exported assets and hydration checks.

Browser screenshot capture timed out, so no pixel comparison is claimed. Rendered geometry and live interactions were checked directly. The pre-existing large hero heading still causes whole-page overflow at 200% text in a narrow phone frame; the header, menu and CTA themselves reflow without overflow. This revision does not change that approved heading.

## Review team

Two coordinating leads and 30 actual specialist agents completed the review, for 32 agents in total. The 24 reference specialists inspected composition, texture, material, typography, silhouettes, hierarchy, alignment, desktop and phone spacing, interaction, copy and brand translation. Six implementation specialists reviewed keyboard behavior, phone geometry, enlarged text, listener lifecycle, React parity and release assets. The same 12 visual specialists revisited the new Blabb header reference after completing the initial hero CTA review.

The reviews produced concrete fixes: coarse-pointer hover reset, forced-colors specificity, ribbon stacking above the open menu, native no-JavaScript disclosure labels, scalable ribbon geometry, menu-grid reflow, inset ribbon focus, and the intermediate-width enlarged-text action wrap. No reviewer changed source or published separately.

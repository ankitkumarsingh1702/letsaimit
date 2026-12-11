# q06 — Strategy clarity

Source-only review of native `services.js`, `section-headings.js`, `dist/services-editorial.css`, the generated `#services` HTML, and the React component, renderer and approved capability data. No rendered verification.

**Concrete concerns**

- The first-visit description, “Pricing, sales and partners,” names subjects without explaining the service. Combined with the price-book artwork, visitors may read Strategy primarily as pricing configuration; GTM planning and partner-program design remain inside the closed disclosure. A small description change such as “Plans for pricing, sales and partners” would clarify the advisory purpose without altering any approved title or bullet.
- “Subscription” alone receives `pricebook-row--selected`. The approved capabilities list three models equally. The highlight could imply a selected or recommended model, which the source does not substantiate. Treat all three equally or ensure the emphasis reads as decorative in rendered review.
- “Partner pricing” accurately reflects approved partner price books, but `.service-float` adds a border, shadow, rounded corners and a 44px minimum height. Its source styling risks looking like an action. Verify that visitors read it as a paper label, particularly beside the genuine “View details” disclosure.

**Supported alignment**

“Price book,” “One-time,” “Subscription,” “Usage-based,” and “Partner pricing” all map directly to approved Strategy capabilities; no numerical claims or new deliverables are invented. Native and React retain the three Strategy titles and nine bullets. The artwork is decorative (`aria-hidden`), while the accessible description and real disclosure carry the meaning. Supporting text is specified at 14px and titles at 16px/600; actual rendering remains unverified.

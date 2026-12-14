# Design review 16 — Font consistency

**Checks.** Read BRIEF.md, CANDIDATE.md, the superseded baseline services.md, and local Services/global/hero CSS. Viewed the supplied reference with view_image. Its centered quotation and selective pastel word highlights support the composition; its large serif lettering should not become the Services typeface.

**Observations.** `dist/style.css` registers the local Plus Jakarta Sans variable font at weights 200–800 and applies it to body. Archivo is registered separately in hero-editorial.css for the hero. Existing Services rules still specify 16px headings, 14px body, 1.45/1.55 leading, and negative tracking on category/service headings. Global h2 and `.service-name` rules also introduce negative tracking and larger sizes, while global section paragraphs impose their own leading. Merely resizing the container will not establish the candidate consistently.

**Proposal.** Scope explicit typography to the new Services prose, inline category headings and highlighted names: `.75rem`, `line-height: 1.75`, `letter-spacing: 0`, and the existing Plus Jakarta Sans family. Use 400 for prose and 600 for category/name text. This yields 12px type and 21px leading at the default root size while respecting text enlargement. Keep the existing h1 outside these resets. No new font import is needed.

**Unresolved risk.** Implementation must verify computed font family, size, weight, tracking and leading after font loading in both builds. This review inspected source and the reference; it did not test a rendered candidate.

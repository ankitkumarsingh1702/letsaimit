# Line breaks and small copy

**Actual checks:** Read BRIEF.md, baseline services.md/content.js and copy reports 04–06; viewed the supplied image with view_image. Applied portfolio-editorial-consistency with the brief’s overrides. The reference’s centered passage has varied line lengths, selective inline highlights and a deliberate one-word final line; that last detail should not be copied into compact service prose.

**Proposal:** Use 0.75rem Plus Jakarta Sans, 1.65–1.7 line-height and a centered measure around 60–66ch, capped by the available width. Keep category labels and service names at the same size. Apply `text-wrap: pretty` to paragraphs and `text-wrap: balance` to short standalone labels; retain natural wrapping as the fallback. Do not balance the entire category as one text block.

Allow spaces in Salesforce Billing, Revenue Cloud and Oracle SOA to wrap normally. Keep highlights inline and able to fragment across lines; avoid inline-block phrases, nonbreaking-space chains, `nowrap`, manual `<br>` tags and `word-break: break-all`. Use `overflow-wrap: anywhere` only as emergency overflow protection, not an intended brand-name break.

Trim connective wording only after checking the capability mappings. Preserve Claude via Salesforce MCP, all platform names, bidirectionality and financial qualifiers. Start any further trimming with the lengthy Middleware paragraph.

**Unresolved risk:** No browser checks performed. Inspect 320–390px widths and enlarged text for solitary last words, broken highlights and overflow before adjusting measure or wording.

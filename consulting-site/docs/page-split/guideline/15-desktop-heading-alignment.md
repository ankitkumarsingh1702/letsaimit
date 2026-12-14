# 15 — Desktop heading alignment

**Status: Clean. Severity: None.**

`dist/section-headings.css:10,40` explicitly centers shared section headings and introduction text for Services, Results, Personio, and How I work. `dist/pages.css:28,37,38` centers section containers, specifies 880px Services and 760px supporting sections, and declares a shared 24px heading bottom margin. `dist/services-editorial.css:19` and `dist/results-editorial.css:9` reinforce that margin.

Repeated grid tracks and start alignment establish consistent item rails within each section (`dist/services-editorial.css:20,44,50`; `dist/results-editorial.css:35`; `dist/pages.css:43,44`). The differing section widths are intentional.

Source-only limit: CSS declarations support these relationships; they do not measure rendered geometry. Root separately reported centered desktop headings at 768/1024/1280px. This pass did not measure computed gaps or change styles. Preserve the current layout.

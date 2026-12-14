# 12 — Material and background

**Checks performed.** Read BRIEF.md, CANDIDATE.md and baseline/services.md; viewed the supplied reference image; inspected native dist/editorial.css and the existing .paper grain definition in dist/style.css. No browser rendering or device testing was performed.

**Observation.** The reference reads as one continuous warm ivory sheet. Its texture is visually subordinate to dark text and flat pastel highlights; no local rectangle establishes a separate reading surface. The candidate should preserve that relationship without importing the reference’s chart regions or oversized quotation treatment.

**Proposal.** Keep #services, its article groups and paragraph wrappers transparent. Retain the current shared paper colors (#FAF6F0 light, #241F23 dark) and existing grain unchanged: the editorial layer uses 0.042 opacity with multiply in light mode and 0.035 with screen in dark mode. The original pseudo-element already sits behind content. Do not add a section noise image, overlay, gradient, border box or paper-colored patch; even a matching flat patch would interrupt the grain. Render all 12px copy with opaque primary ink. Apply solid theme-aware pastel tokens only behind service-name spans, with square corners and natural fragment wrapping; keep separators faint and short.

**Unresolved risk.** Static CSS inspection cannot confirm grain visibility or highlight legibility at this smaller text size. Review actual light/dark screenshots at normal scale, especially wrapped highlights and the transition into surrounding sections.

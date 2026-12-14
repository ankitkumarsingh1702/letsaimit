# 21 — Tablet transitions

Observed: the reference relies on a wide canvas, a narrow rail, aligned project labels and generous ribbon tracks. Compressing every column would destroy that hierarchy.

Adaptation: current source caps the paper at 960px and services sections inside an 80px inset; at 768px, section space is approximately 656px. A 1152px maximum alone does not remove these inherited constraints. Keep the side rail only while the title column and roughly 24rem of paragraph space remain available. Otherwise move the exact introduction and CTA into an upper band, reduce decorative offsets, and retain the strip, dotted separators and colored tabs. Stack each 16px title above its complete 14px paragraph when that reading width no longer fits. Keep rows content-driven and preserve the main heading.

Risk: viewport-only breakpoints can miss the narrower actual container. These are source-based recommendations, not browser verification.

Verified: personally viewed the reference image and read guideline/native sources.

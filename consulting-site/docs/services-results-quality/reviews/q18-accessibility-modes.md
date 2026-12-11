# Q18 — Reduced motion and forced colors

Source-only: no actionable defect found.

`prefers-reduced-motion` disables transitions on `#services .service-chevron`, `#services .service-category > summary`, and `#proof .result-chevron`; shared `*,*:before,*:after` also disables animations.

Forced colors removes `#services .service-art::before` and `#services .service-art::after`, resets artwork surfaces to `Canvas`/`CanvasText`, and removes shadows. Border connectors remain on `#services .system-link`, `#services .system-rail > span:not(:last-child)::after`, and `#services .flow-document:not(:last-child)::after`. Results adds no fills/shadows; `#proof .result-metrics dt` retains a `Highlight` border. `#services .service-category > summary:focus-visible` and `#proof .result-detail > summary:focus-visible` retain 3px outlines colored `Highlight`.

Decorative artwork detail is not essential content. Limit: no emulation, assistive-technology, or pixel validation.

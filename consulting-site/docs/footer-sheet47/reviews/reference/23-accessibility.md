# 23 — Accessibility

**Reader:** `/root/footer47_reference_orchestrator/reference23_accessibility`

**Personal evidence:** I personally called `view_image` on `upload/image(20261213-225731).png` and inspected the returned reference. I read the full `footer47/BRIEF.md`, current implementation contract, native `page-chrome.js` footer functions, actual `dist/editorial.css` palette, and supplied guideline §3 typography. This is a source/reference assessment; no browser tests or production edits were performed.

The reference separates faint atmospheric lettering from its functional sheet. Preserve that distinction: the giant dotted LetsAimIt container is `aria-hidden="true"`, noninteractive, and never focusable. Clip only its decorative layer and the notch background. Keep the opaque sheet, real text, and focus outlines outside every clipping path; decorative crosses and rules receive no accessible labels.

Retain the existing footer landmark and `nav` named **Footer navigation**. DOM and visual order should agree: readable brand row; Home/Services; company/location; LinkedIn/Email; Privacy/Back to top; copyright. These sparse groups need no invented headings. Keep visible labels inside their exact accessible names: **Services — See what I cover**, **Dhiraj Mishra on LinkedIn**, **Email Dhiraj Mishra**, and **Back to top**. Preserve genuine LinkedIn theme images with empty alt and existing `aria-hidden` mail/home SVGs; readable labels supply their meaning.

Privacy remains `button type="button"` with `.privacy-button`, opening the unchanged dialog. Preserve its existing keyboard behavior and focus return. Every link/button needs at least 44px width and height, plus unobstructed 3px focus outlines. Keep focus clear of gutter rules and the sheet edge.

Use opaque current ink/muted/accent tokens on the sheet for essential text at ≥4.5:1. In forced colors, suppress the watermark, grain, and decorative crosses; retain visible text, control boundaries, and system-color focus. Keep the composition static.

Preserve rem-based 24/16/14 roles. Let the sheet grow, company text wrap, and icon-plus-label actions expand. The enlarged LetsAimIt brand needs a shrinkable text span with an emergency word break; Back to top must wrap beside its icon. The outer-footer 16rem query does not guarantee sufficient inner sheet width, so reflow to one column when actual controls require it.

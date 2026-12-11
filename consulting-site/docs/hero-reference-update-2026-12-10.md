# Hero reference update — 10 December 2026

## Scope

Update `#hero-title` and `#main > section.hero.reading > p` from the supplied Pinterest reference. The existing portrait and action row are aligned to the same central axis; their content, size and behavior remain unchanged. Every other section, destination, image and interaction is preserved.

## Copy

Label: **Independent advisor**

Headline: **From first lead / to paid invoice.**

Paragraph: **I’m Dhiraj. I help software companies connect pricing, sales quotes and billing.**

The role label makes clear this is advisory work. The supporting sentence names the person, audience and specific service, without requiring visitors to know the term Lead-to-Cash.

## Design translation

The reference contributes the dense stacked headline, small outlined contextual label, one angled marker highlight and a fine graph-paper surface. The implementation uses the site's actual Plus Jakarta Sans font and blue/neutral palette. It introduces no extra font, emoji, sticker artwork or decorative container.

| Role | Size | Weight | Rhythm |
| --- | --- | --- | --- |
| Advisor label | 14px | 500 | 1.5 line height |
| Hero title | 32–58px, responsive | 800 | 1.06 line height, −.055em tracking |
| Supporting paragraph | 16px | 400 | Existing 1.7 line height |

Headline phrases are separated into deliberate semantic lines. The paragraph uses balanced wrapping; “and billing.” stays together as a fallback against a one-word last line. The gap below the title is 24px on phones and 28px on larger layouts.

The blue grid uses 36×44px cells on desktop and 28×34px cells on phones. A radial mask blends the grid, blue wash and subtle paper grain into the surrounding surface. The marker tilts by two degrees while the text stays upright. Light and dark appearances use the same composition and existing color variables. The paragraph blends the site's ink/muted colors for stronger contrast over the texture.

## Validation

The cloud browser loaded the real preview at 320, 390, 430, 768 and 1280px iframe widths, including dark appearance at 390 and 1280px. Its visible QA readout confirmed that the font loaded, the headline occupied the intended two lines, the paragraph had no isolated final word, and the page had no horizontal overflow. Body-section heading sizes remained 22px on phone and 24px on desktop.

The final paragraph lines at 390px and above were:

> I’m Dhiraj. I help software companies  
> connect pricing, sales quotes and billing.

At 320px they were:

> I’m Dhiraj. I help software  
> companies connect pricing,  
> sales quotes and billing.

Scope comparison confirmed that, after removing the two target nodes, the original and updated HTML were identical. The original CSS remains unchanged before the appended hero rules. The interaction script is byte-identical.

Screenshot capture timed out in the browser environment, including a cropped attempt. Validation therefore uses live browser layout measurements, rendered text and source checks; no screenshot-based pixel-comparison claim is made.

The synchronized React source builds successfully, matches the updated static body structure and CSS/assets, and passes four interaction/hydration tests.

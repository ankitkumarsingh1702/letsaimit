# V3 image and identity sources

## Original photographs
Both photographs were downloaded from the user-specified LetsAimIt website on 9 December 2026. The coach page explicitly identifies Dhiraj Mishra and links to the same LinkedIn profile supplied in the portfolio content.

Source page: https://letsaimit.com/coach/

- `dist/assets/v3/dhiraj-coaching.webp`: https://letsaimit.com/assets/optimised/coach-goalie-conversation-before-the-game-34bc93c6-1440.webp — source alt: “Coach Dhiraj talking with a young goalkeeper before a game in Frisco, Texas”. Used as an original personal photograph in About.
- `dist/assets/v3/dhiraj-strategy.webp`: https://letsaimit.com/assets/optimised/defining-strategy-4f2eae27-1024.webp — source alt: “Coach Dhiraj explaining a game to his young players in Frisco, Texas”. Used as an original personal photograph in About.

These are coaching photographs, not photographs of advisory client engagements. The site labels the context as coaching with LetsAimIt and links to the source coach page.

## New images
Created with the built-in image-generation tool. Exact prompts are retained in `docs/v3-image-prompts.json`.

- `dist/assets/v3/dhiraj-portrait.webp`: grayscale portrait edit based on the adult in the original coaching photograph. The prompt preserves face, hair, sunglasses, age and expression; changes crop, background and shirt. It is an edited portrait, not a newly sourced studio photograph. Full-resolution original output: `source-art/v3/dhiraj-portrait.png`.
- `dist/assets/v3/migration-art.webp`: conceptual optical-glass ledger still life for the Slack/Salesforce migration work. Full-resolution output: `source-art/v3/migration-art.png`.
- `dist/assets/v3/quote-art.webp`: conceptual contract-paper, pen and clip still life for quoting and partner-order work. Full-resolution output: `source-art/v3/quote-art.png`.

The work-cover still lifes are conceptual artwork. Company marks and exact result labels are live HTML over the artwork. They are not fabricated client screenshots. The V2 generated isometric Lead-to-Cash illustration remains as a secondary, softly blended illustration for the Personio section.

WebP files preserve the generated artwork while reducing delivery size. ImageMagick was used only for web-format/size optimization after generation. Original PNG outputs are preserved separately from the deployed static directory.

## Brands and typography
Existing authentic company marks remain self-hosted; no generated or letter-substitute company logos are used. See `brand-asset-sources.json` for provenance. Plus Jakarta Sans is self-hosted with its OFL license. All ordinary navigation/service icons are a consistent code-native SVG stroke set; they do not masquerade as brand marks.

## Profile photo update — 10 December 2026

The live hero now uses `dist/assets/dhiraj-profile-476b6bb5.jpg`, the exact unmodified JPEG supplied by the user as `DhirajProfilePic.JPG` (768×1024, 128,213 bytes). Its SHA-256 is `476b6bb5adf86ac54f1a67319ba27e6905b0b8f4e2b5c3d9f26ee6f6c070ccf0`. The existing 80px desktop/64px phone circular frame is retained, with natural color and CSS object-position 50% 12%. No image generation or retouching was used. The earlier generated portrait remains a historical source asset and is no longer referenced by the live hero.

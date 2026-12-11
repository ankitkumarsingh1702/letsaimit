# Scroll photo collage

Date: 10 December 2026

## Scope and placement

This revision replaces the two photo prints in About with a six-photo field. The header, hero, portrait, CTA, advisory work strip, company history, About introduction, other sections, and their destinations retain the version 9 markup. Coaching images remain inside the personal About section so they are not mistaken for advisory client engagements.

The existing strings “Before the game”, “Planning with the team”, and “Coaching with LetsAimIt” remain. The first two images refer to their caption spans through `aria-describedby`.

## Reference evidence

- Reference: https://www.superlocaldesign.com/en
- The connected browser failed to initialize. The cloud browser returned “This page couldn’t load”; one reload produced the same result. No denial of automated traffic was shown.
- Firecrawl successfully captured a 1440px-wide full-page still and the rendered/public source on 10 December 2026. Its still shows circular photographs and reflective colored discs forming an irregular, open globe, with varied depth/size and no enclosing card.
- Public source chunk `/_next/static/chunks/3omqlz6-8o838.js` defines 52 items, a globe layout, passive scroll progress, fly/settle/read/close phases, and separate narrow/reduced variants. This supports the interpretation of scroll-driven globe-to-field motion.
- Exact live scroll choreography was not visually verified. This implementation is an adaptation of the captured composition and source-informed motion, not a claim of pixel-identical or frame-identical reproduction. No Superlocal photographs, festival identities, dot wordmark, video or production code are included in the portfolio.

## Composition and material

Six distinct original photographs form an irregular oval. The conversation is the largest anchor; the strategy image is the second narrative anchor. Smaller scenes supply context. Photography keeps its natural colors. A stationary blue wash and fine grain blend into the existing paper surface; the field background is transparent. Photo edges use token-derived fine highlights and shallow shadows. No new typography role, text heading, button, symbol or enclosing panel is added.

The field is 760px maximum on desktop with a 1.42 aspect ratio. At 560px and below it uses a separate taller .86 aspect ratio and a purpose-built position/size map. All coordinates are percentages of the field. The existing 14px caption role and Plus Jakarta Sans remain. The two captions are stationary below the photographs, and the source link follows them.

## Motion and fallback

Native page scrolling moves a compact, lightly turned cluster toward the settled field. The movement finishes as the field reaches the viewport's central area. It then remains settled as ordinary scrolling carries it away. Scrolling back reverses the same path. There is no pinning, scroll interception, autoplay, pointer-follow effect, canvas, video, animation dependency, or empty motion spacer.

The module uses passive scroll/resize listeners and one scheduled animation frame per update. Geometry is cached until size changes. When reduced motion is requested, pending work is canceled, transform variables are cleared, and no scroll frames are scheduled; the final CSS composition remains visible. Preference changes are handled during the visit. React removes listeners, the observer and queued frames when unmounted. Without JavaScript, the same final composition and all captions/source content remain available.

## Original image sources

All photographs are self-hosted, unchanged WebP bytes from the user-authorized LetsAimIt website. The four new files were downloaded on 10 December 2026; no generation, retouching or conversion was applied. CSS circular cropping does not modify the source files.

| Local asset | Original source | Source context |
| --- | --- | --- |
| `assets/v3/dhiraj-coaching.webp` | https://letsaimit.com/assets/optimised/coach-goalie-conversation-before-the-game-34bc93c6-1440.webp | Coach talking with a young goalkeeper before a game in Frisco, Texas |
| `assets/v3/dhiraj-strategy.webp` | https://letsaimit.com/assets/optimised/defining-strategy-4f2eae27-1024.webp | Coach explaining a game to young players in Frisco, Texas |
| `assets/collage/team-after-game.webp` | https://letsaimit.com/assets/optimised/pic-post-winning-the-game-d0f8a2a3-960.webp | Young players in red shirts and their coaches after a game |
| `assets/collage/families-after-game.webp` | https://letsaimit.com/assets/optimised/parents-players-coach-pic-post-game-6a3d87b0-960.webp | Young players, families and coach after a game |
| `assets/collage/evening-session.webp` | https://letsaimit.com/assets/optimised/team-selection-sessions-81db094b-960.webp | Players gathered around a coach during an evening session |
| `assets/collage/training-session.webp` | https://letsaimit.com/assets/optimised/initial-days-of-kids-training-6fac9aad-960.webp | Children running during a training session |

Context sources: https://letsaimit.com/ and https://letsaimit.com/coach/. The four new originals total 476,104 bytes and are lazy-loaded below the first viewport. The current hero continues to use the exact user-supplied JPEG.

## Verification record

Verification details and completed reviewer records accompany this file. The reference screenshot was inspected; CUA capture of the portfolio continued to time out, so browser checks initially used rendered DOM geometry and real scroll interactions. No physical-device/Safari review is implied.

## Post-publication visual review

Fresh full-page captures of version 10 were inspected at 1440px desktop and 390px phone widths, including native-resolution About crops. All six photographs, circular crops, blue paper blending, captions and section spacing rendered as intended. These still captures supplement the native-scroll checks; they are not an exact animation comparison with Superlocal.

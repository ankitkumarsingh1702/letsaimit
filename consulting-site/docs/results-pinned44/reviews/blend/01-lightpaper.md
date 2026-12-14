# Light paper / background blend

Verified: actually viewed the supplied PNG; read the complete guideline, `results.js`, `dist/results-editorial.css`, relevant `dist/editorial.css` tokens/inheritance, and built adjacent-section markup. No rendered screenshot inspected.

The light material hierarchy is coherent: inherited `#FAF6F0` paper, `#FFFAF4` inset and logo well, approved pastel frames, dark body ink, and plum/amber metrics. The current shadow layers give the colored paper separation without introducing another board surface. The absolute logo now crosses the frame/inset boundary as intended.

**Highest blend improvement (inference pending browser QA):** `.result-board-background` clips at both inline edges, but its mask fades only vertically. Thus horizontal grid lines and dashed paths retain their opacity until a hard side cutoff. Feather those edges to continue the surrounding paper more naturally:

```css
#proof .result-board-background {
  mask-image:
    linear-gradient(to bottom, transparent, #000 48px,
      #000 calc(100% - 48px), transparent),
    linear-gradient(to right, transparent, #000 28px,
      #000 calc(100% - 28px), transparent);
  mask-composite: intersect;
}
```

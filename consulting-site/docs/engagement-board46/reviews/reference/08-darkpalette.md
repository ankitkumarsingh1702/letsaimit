# 08 — Dark palette

Observed: the supplied reference is light only. Its rail, toolbar, inset board, saturated bars, translucent tails, dotted guides and soft shadow form distinct layers; no dark rendering was supplied.

Adaptation: inherit existing `[data-theme="dark"]` tokens: paper `#241F23`, alternate paper `#221C24`, card `#2E272D`, and soft card `#352C34`. Keep complete paragraphs in neutral `--editorial-muted` (`#D6C9D1`) and titles in `--editorial-ink` (`#FFF8F5`). Reserve poster plum `#8F376B`, coral `#F7A584`, violet `#BAA0D3`, and honey `#F7C66A` for controlled accents. Mix translucent tails into the underlying card; use the existing 9%-opacity grid token, not glowing outlines. Retain thin borders and subdued shadow without a new theme switch.

Risk: light text over bright coral/honey fails the intended hierarchy; keep saturated fills decorative or explicitly verify their foreground contrast. Dark tails must remain architectural, without invented progress meaning.

Verified: personally viewed the reference image and read guideline/native sources.

# q10 — Dark texture and material review

**Verdict: source pass, with one minor depth concern.** Reviewed current native Services markup/CSS, shared title treatment, loaded theme tokens and built markup. React Services/theme CSS matches; native copy changed during review and needs mirror synchronization. No rendered screenshot was supplied; this is not a visual sign-off.

Dark materials use the intended plum canvas (`#241f23`) and sheet surface (`#2e272d`), with honey, orchid and blush tints. The new illustrations contain no hard-coded light fills, pure-white surfaces, enclosing section panel or emoji. The sole hard-coded purple accent has an explicit dark replacement. Header selection colors also switch correctly.

Texture is restrained in source: diagonal hatch opacity is `.22` on an already `.18`-alpha rule (approximately 4% before masking), with a radial mask; dark halos are further reduced to `.65`. The `.13`-alpha inset highlight avoids a bright white rim.

**Minor concern:** sheet-to-canvas contrast is only **1.12:1**, and generic rule lines composite to approximately **1.57:1**. Depth therefore relies on tinted borders, offset layers and accent-colored shadows, which may read as a faint glow on dark displays. Check the Systems connectors and Migration back layer in a saved dark screenshot before increasing contrast; these marks are decorative, so these figures do not establish an accessibility failure.

**Color math, not rendering:** ink/card **13.85:1**, muted/card **9.09:1**; amber/honey **7.03:1**, purple/orchid **8.14:1**, rose/blush **6.31:1**. These solid text pairs clear AA. No blocking dark-theme defect identified.

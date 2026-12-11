# G05 — Palette corrections

- Replace five incorrect `--gallery-backdrop` values with the brief’s exact endpoints: Pebl `#FFE3A4 → #F4AE63`; Intuit `#47846F → #1D574A`; Rackspace `#FAAB99 → #DF6A78`; Wipro `#75A5EC → #3D6FC4`; Bristlecone `#F8D46C → #E4AE56`. Preserve the existing gradient directions where applicable; give currently solid fills a controlled upper-left-to-lower-right gradient.
- Bind those palettes to each company’s permanent identifier during reordering. Personio and KT both retain `#D2ECE0` with `#186E69`; do not assign colors by list position.
- Remove the dark-theme filter from the entire `.career-gallery-media`. It also darkens authentic logos and changes every supplied artwork color. Apply any needed dark adjustment only to explicitly selected illustration layers.
- Preserve `background:none`, zero border, and zero shadow on both item and card. Keep tinted planes inside the clipped media and illustrations; body, actions, and expanded detail must sit directly on shared `#FAF6F0` / `#241F23` paper.
- Retain Rackspace’s light-label ink override: rose-on-tint is only **4.33:1**, whereas `#231E20` on that tint is **12.39:1**. Keep the other tested text tokens: all remaining light CTA labels are **4.84:1–6.25:1**, dark labels **7.13:1–8.42:1**, and muted body text **7.36:1 / 10.14:1** against the specified shared papers.

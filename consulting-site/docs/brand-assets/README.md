# Work history logo assets

Sourced from official websites or company-issued press materials on 11 December 2026 (Asia/Calcutta). These are current company identities, not a claim that each logo was used during Dhiraj's employment period. No dates or roles have been added.

## Copy these ten assets

| Company | Light file | Dark file / presentation | Source |
| --- | --- | --- | --- |
| Personio | `personio.svg` | Original monochrome geometry can use a CSS invert filter | [Official Personio page](https://www.personio.com/org/) links the [wordmark](https://images.ctfassets.net/p03bi75xct27/63MjoVGVR0nzzhwVyPtACw/b9cee13c91b3007892000f5fde779a24/Personio_Wordmark_Black.svg) |
| Cisco Webex | `webex.png` | `webex-dark.png` | [Official site](https://www.webex.com/) header [light](https://www.webex.com/content/dam/www/us/en/images/header/2026/webex-nav-logo/webex-by-cisco.png) and [dark](https://www.webex.com/content/dam/www/us/en/images/header/2026/webex-nav-logo/webex-by-cisco-whitetext.png) |
| Gotransverse | `gotransverse.svg` | `gotransverse-dark.svg` | [Official site](https://gotransverse.com/) header [light](https://gotransverse.com/hubfs/gotranserve_2025/images/logo-blue.svg) and footer [dark](https://gotransverse.com/hubfs/gotranserve_2025/images/logo-white.svg) |
| Wipro | `wipro.svg` | Use original; a CSS monochrome filter is a possible dark presentation fallback | [Official site](https://www.wipro.com/) [current navigation SVG](https://www.wipro.com/content/dam/wipro/social-icons/wipro_new_logo.svg) |
| Bristlecone | `bristlecone.png` | Original with CSS monochrome filter if required for dark contrast | [Official site](https://www.bristlecone.com/) [header PNG](https://www.bristlecone.com/bristlecone-logo.png); bcone.com redirects to this site |
| Korea Telecom (KT) | `kt-standard.png` | `kt-dark.png` | [Official Corporate Identity page](https://corp.kt.com/eng/html/intro/design/ci.html) [CI ZIP](https://corp.kt.com/data/pr/cibi/ci/wordmark/KT_CI.zip) |
| Rackspace | `rackspace.png` | CSS multiply on light; CSS invert plus screen on dark | [Company-issued release](https://www.globenewswire.com/news-release/2023/08/29/2733659/0/en/Rackspace-Technology-Launches-FAIR-AI-Diagnostic-Allowing-Organizations-to-Baseline-AI-Readiness-and-Receive-Tailored-Recommendations-on-Next-Steps-in-Minutes.html), [attachment page](https://www.globenewswire.com/NewsRoom/AttachmentNg/3397ed0c-def0-4eb1-a4f0-1408e03161e0), [original PNG](https://ml.globenewswire.com/Resource/Download/3397ed0c-def0-4eb1-a4f0-1408e03161e0) |

## Rendering notes

All original vectors and raster assets are unchanged. KT files were extracted unchanged from its official archive. Raster files are transparent except Rackspace, whose original PNG has a white background. A presentation blend avoids a white rectangle; no image editing or substitute logo is needed.

Wipro's wordmark is `.cls-8 { fill: #351a55; }`; the other seven classes carry the colored circles. The source SVG was not edited and no unverified negative variant was invented. Wipro publishes a [logo usage guideline](https://www.wipro.com/content/dam/nexus/en/brand/pdf/wipro-logo-usage-guidelines-2022.pdf) with monochrome options, but that document is older than the current retrieved navigation asset.

There is essentially no spare transparent padding in these marks. Preserve intrinsic ratios. Do not put a wide wordmark in a square well or crop it to a circle.

For a 250px available group:

- Wipro 52px + Bristlecone 124px + KT 32px + two 12px gaps = 232px. Their heights are approximately 20.8, 14.0, and 26.1px.
- Webex 60px + Gotransverse 72px + Rackspace 84px + two 12px gaps = 240px. Their heights are approximately 16.6, 42.2, and 25.9px. Gotransverse's small wordmark under the large GT symbol is necessarily small at this width; keep the complete company name in the record's visible text.

## Verification

`asset-validation.json` records file sizes, SHA-256, dimensions and transparency. SVG XML was checked for script, foreignObject, iframe, embedded image, external href, event handlers, and external CSS URL references; none were found. Personio, Wipro and Gotransverse were rendered through Inkscape and visually inspected as scratch previews. Webex, Bristlecone, KT and Rackspace original PNGs were opened and visually inspected. `provenance.json` contains machine-readable sources and notes.

The `.html` pages, `kt.zip`, `kt.png`, and `validation-previews/` folder are research intermediates. Do not copy them into the deployable asset folder.

No native Site or React files were modified by this asset task.

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Home post-hero sections use unified typography tokens without hardcoded font sizes or weight-500 drift", async () => {
  const [siteCss, storiesCss, relatedCss] = await Promise.all([
    readFile(new URL("../src/styles/site.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/stories/parent-stories.css", import.meta.url), "utf8"),
    readFile(new URL("../src/components/related-pages.css", import.meta.url), "utf8"),
  ]);

  // Parent stories & related pages must contain zero hardcoded px/rem font-size declarations.
  assert.doesNotMatch(storiesCss, /font-size\s*:\s*\d+(?:\.\d+)?(?:px|rem)/, "parent-stories.css must use --type-* tokens only");
  assert.doesNotMatch(storiesCss, /line-height\s*:\s*\d+(?:\.\d+)?px/, "parent-stories.css must use --line-* or --type-* tokens only");
  assert.doesNotMatch(relatedCss, /font-size\s*:\s*\.?\d+(?:\.\d+)?(?:px|rem)/, "related-pages.css must use --type-* tokens only");

  // Parent stories uses unified design tokens across headings, tags, body, authors, and dialog.
  for (const token of [
    "var(--type-h2)",
    "var(--line-h2)",
    "var(--type-h3)",
    "var(--line-h3)",
    "var(--type-intro)",
    "var(--line-intro)",
    "var(--type-body)",
    "var(--line-body)",
    "var(--type-action)",
    "var(--line-action)",
    "var(--type-label)",
    "var(--line-label)",
    "var(--type-caption)",
    "var(--line-caption)",
    "var(--type-quote)",
  ]) {
    assert.ok(storiesCss.includes(token), `parent-stories.css should reference ${token}`);
  }

  // Related pages heading uses the unified bold label role (14/20 w600).
  assert.match(relatedCss, /\.related-pages\s*>\s*p\s*\{[^}]*font-size:\s*var\(--type-label\)[^}]*font-weight:\s*600[^}]*line-height:\s*var\(--line-label\)/s);

  // Home post-hero section sub-headers (Facts, Gallery, Coach) all share --type-intro (18/28 w400).
  assert.match(siteCss, /\.facts-intro p,\s*\.section-aside p,\s*\.home-coach-copy p\s*\{[^}]*font-size:\s*var\(--type-intro\);[^}]*line-height:\s*var\(--line-intro\);/s);

  // Facts stat labels use weight 600 (eliminating lone w500 drift on Home).
  assert.match(siteCss, /\.fact-label,[\s\S]*?font-weight:\s*600;/);

  // Coach chips and mobile activity pills use unified label/legal tokens with proper line-heights.
  assert.match(siteCss, /\.coach-feature-chip\s*\{[^}]*font-size:\s*var\(--type-label\);[^}]*font-weight:\s*600;[^}]*line-height:\s*var\(--line-label\);/s);
  assert.match(siteCss, /\.facts-mobile-activities span\s*\{[^}]*font-size:\s*var\(--type-label\);[^}]*font-weight:\s*600;[^}]*line-height:\s*var\(--line-label\);/s);
  assert.match(siteCss, /\.facts-mobile-activities span\s*\{[^}]*font-size:\s*var\(--type-legal\);[^}]*line-height:\s*var\(--line-legal\);/s);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Blogs, Bengaluru Locations, and YouTubeShortCard strictly follow the unified Plus Jakarta Sans token schema", async () => {
  const [siteCss, blogsCss, locationsCss, ytCss] = await Promise.all([
    readFile(new URL("../src/styles/site.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/blog/blogs.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/locations/locations.css", import.meta.url), "utf8"),
    readFile(new URL("../src/components/youtube-short-card.css", import.meta.url), "utf8"),
  ]);

  // Shared editorial tokens exist in site.css :root and responsive breakpoints.
  for (const token of [
    "--type-editorial-h1: 44px;",
    "--line-editorial-h1: 50px;",
    "--type-editorial-h2: 28px;",
    "--line-editorial-h2: 36px;",
  ]) {
    assert.ok(siteCss.includes(token), `site.css must define ${token}`);
  }

  for (const [name, css] of [
    ["blogs.css", blogsCss],
    ["locations.css", locationsCss],
    ["youtube-short-card.css", ytCss],
  ]) {
    assert.doesNotMatch(
      css,
      /font-size\s*:\s*(?:clamp\(|\d+(?:\.\d+)?(?:px|rem))/i,
      `${name} must use --type-* tokens instead of hardcoded font sizes`,
    );
    assert.doesNotMatch(
      css,
      /\bfont\s*:\s*(?:\d+\s+)?\d+(?:\.\d+)?(?:px|rem)/i,
      `${name} must not use hardcoded px/rem sizes in font shorthand`,
    );
    assert.doesNotMatch(
      css,
      /line-height\s*:\s*\d+(?:\.\d+)?px/i,
      `${name} must use --line-* tokens instead of hardcoded px line-heights`,
    );
    assert.doesNotMatch(
      css,
      /font-weight\s*:\s*(?:500|650|750)\b/i,
      `${name} must only use allowed weights (400, 600, 700, 800)`,
    );
  }

  // Editorial headings share the exact editorial token ladder across Blogs, Locations, and Video Cards.
  assert.ok(blogsCss.includes("var(--type-editorial-h1)"), "blogs.css should use --type-editorial-h1");
  assert.ok(blogsCss.includes("var(--type-editorial-h2)"), "blogs.css should use --type-editorial-h2");
  assert.ok(locationsCss.includes("var(--type-editorial-h1)"), "locations.css should use --type-editorial-h1");
  assert.ok(locationsCss.includes("var(--type-editorial-h2)"), "locations.css should use --type-editorial-h2");
  assert.ok(ytCss.includes("var(--type-editorial-h2)"), "youtube-short-card.css should use --type-editorial-h2");
});

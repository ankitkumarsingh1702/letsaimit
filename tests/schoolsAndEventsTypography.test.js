import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Schools and Events pages strictly follow the unified Plus Jakarta Sans token schema", async () => {
  const [schoolsCss, eventsCss] = await Promise.all([
    readFile(new URL("../src/features/schools/schools.css", import.meta.url), "utf8"),
    readFile(new URL("../src/features/events/events.css", import.meta.url), "utf8"),
  ]);

  for (const [name, css] of [
    ["schools.css", schoolsCss],
    ["events.css", eventsCss],
  ]) {
    assert.doesNotMatch(
      css,
      /font-size\s*:\s*(?:clamp\(|\d+(?:\.\d+)?(?:px|rem))/i,
      `${name} must use --type-* tokens instead of hardcoded font sizes`,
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
    for (const token of [
      "var(--type-h1)",
      "var(--line-h1)",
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
      "var(--type-legal)",
      "var(--line-legal)",
    ]) {
      assert.ok(css.includes(token), `${name} should reference ${token}`);
    }
  }

  // Events calendar day metric uses the shared --type-metric / --line-metric token.
  assert.ok(eventsCss.includes("var(--type-metric)"), "events.css should use --type-metric for .ev-date-day");
  assert.ok(eventsCss.includes("var(--line-metric)"), "events.css should use --line-metric for .ev-date-day");
});

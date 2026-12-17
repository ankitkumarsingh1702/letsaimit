import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PUBLIC_PAGES } from "../src/lib/seo.js";

test("analytics page allowlist covers all public blog and local routes while excluding private pages and PII", async () => {
  for (const page of PUBLIC_PAGES) {
    assert.ok(page.page.length <= 100, `GA4 page_name exceeds 100 chars: ${page.page}`);
    assert.ok(!["admin", "parent", "coaching", "signin"].includes(page.page));
  }

  const source = await readFile(new URL("../src/lib/analytics.js", import.meta.url), "utf8");
  assert.match(source, /import \{ PUBLIC_PAGES \} from "\.\/seo\.js";/);
  assert.match(source, /PUBLIC_PAGES\.map\(page => page\.page\)/);
  assert.match(source, /export function trackPageView\(page\)/);
  assert.match(source, /"page_view"/);
  assert.match(source, /"video_play"/);
  assert.match(source, /"planner_interact"/);
  assert.match(source, /"checklist_print"/);
  assert.match(source, /allow_google_signals: false/);
  assert.match(source, /allow_ad_personalization_signals: false/);
  assert.doesNotMatch(source, /"admin"|"parent"|"coaching"|"signin"/);

  const allowed = new Set([...PUBLIC_PAGES.map(page => page.page), "register", "notfound"]);
  for (const key of [
    "blogs",
    "blog-kids-fitness-programmes-bangalore",
    "blog-personal-trainer-and-physical-training-for-kids-bangalore",
    "local-basketball",
    "local-football",
    "coach",
    "register",
  ]) {
    assert.equal(allowed.has(key), true, `Expected public key to be allowed: ${key}`);
  }
  for (const denied of [
    "admin",
    "parent",
    "coaching",
    "signin",
    "parent@example.com",
    "https://letsaimit.com/?token=secret",
    "+919876543210",
  ]) {
    assert.equal(allowed.has(denied), false, `Expected private/PII value to be rejected: ${denied}`);
  }
});

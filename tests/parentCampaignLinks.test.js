import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFile } from "node:fs/promises";

test("private campaign kit has four fixed public links, honest copy and no automatic delivery", async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
  t.after(() => vite.close());
  const kit = await vite.ssrLoadModule("/src/features/admin/ParentCampaignLinks.jsx");
  const keys = ["whatsappBasketball", "instagramBasketball", "whatsappProgramme", "instagramProgramme"];
  for (const key of keys) {
    const content = kit.parentCampaignContent(key), url = new URL(content.link);
    assert.equal(url.origin, "https://letsaimit.com");
    assert.deepEqual([...url.searchParams.keys()].sort(), ["utm_campaign", "utm_medium", "utm_source"]);
    assert.equal(url.searchParams.get("utm_source"), key.startsWith("whatsapp") ? "whatsapp" : "instagram");
    assert.equal(url.searchParams.get("utm_medium"), "social");
    assert.equal(url.pathname, key.endsWith("Basketball") ? "/bengaluru/basketball-coaching/" : "/programme/");
    assert.match(content.message, /aged 5–14/);
    assert.match(content.message, /Nambiar Bellezea and Nambiar Ellegenza/);
    assert.match(content.message, /Request a first session/);
    assert.match(content.message, /confirm availability, timings and community access/);
    assert.doesNotMatch(content.message, /guaranteed|same.day|within \d|customer verified/i);
  }
  assert.equal(kit.parentCampaignContent("untrusted"), null);
  const html = renderToStaticMarkup(React.createElement(kit.default, { checkAccess: async () => true }));
  assert.match(html, /Parent invitation links/); assert.match(html, /readonly/i);
  assert.equal((html.match(/<option /g) || []).length, 4);
  assert.match(html, /Nothing is sent automatically/);
  assert.doesNotMatch(html, /<form|href="https:\/\/(?:wa.me|api.whatsapp.com)/);
  const admin = await readFile(new URL("../src/features/admin/AdminPage.jsx", import.meta.url), "utf8");
  assert.match(admin, /view === "overview" && <ParentCampaignLinks key=\{auth.user.id\} checkAccess=\{auth.checkAccess\}/);
  assert.match(admin, /auth.phase !== "authorized" \|\| !auth.user/);
  const { default: RequestDetail } = await vite.ssrLoadModule("/src/features/admin/RequestDetail.jsx");
  const detail = renderToStaticMarkup(React.createElement(RequestDetail, { row: { id: "saved", parentName: "Fixture parent", revision: 1, acquisitionLabel: "WhatsApp · Basketball first session" }, open: false }));
  assert.match(detail, /<dt>Shared campaign<\/dt><dd>WhatsApp · Basketball first session<\/dd>/);
  assert.doesNotMatch(detail, /<input[^>]*(?:acquisition|campaign)/);
});

test("copy rechecks approved access, ignores stale work and uses only a mocked clipboard", async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
  t.after(() => vite.close());
  const { copyParentCampaign, parentCampaignContent } = await vite.ssrLoadModule("/src/features/admin/ParentCampaignLinks.jsx");
  const writes = [], options = { key: "instagramBasketball", kind: "message", writeText: async text => writes.push(text) };
  assert.deepEqual(await copyParentCampaign({ ...options, checkAccess: async () => false }), { ok: false, code: "access" });
  assert.deepEqual(await copyParentCampaign({ ...options, checkAccess: async () => { throw new Error("private-access-detail"); } }), { ok: false, code: "access" });
  assert.deepEqual(await copyParentCampaign({ ...options, checkAccess: async () => true, isCurrent: () => false }), { ok: false, code: "access" });
  assert.equal(writes.length, 0);
  assert.deepEqual(await copyParentCampaign({ ...options, checkAccess: async () => true }), { ok: true, code: "copied" });
  assert.deepEqual(writes, [parentCampaignContent(options.key).message]);
  assert.deepEqual(await copyParentCampaign({ ...options, kind: "link", checkAccess: async () => true }), { ok: true, code: "copied" });
  assert.equal(writes[1], parentCampaignContent(options.key).link);
  const failed = await copyParentCampaign({ ...options, checkAccess: async () => true, writeText: async () => { throw new Error("private-clipboard-detail"); } });
  assert.deepEqual(failed, { ok: false, code: "clipboard" });
  assert.doesNotMatch(JSON.stringify(failed), /private/);
});

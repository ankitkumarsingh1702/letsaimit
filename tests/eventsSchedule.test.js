import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { PAGE_META } from "../src/lib/seo.js";

test("unconfirmed next match uses an honest date-pending state and matching general enquiry", async t => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: "custom" });
  t.after(() => vite.close());
  const { default: EventsPage, NEXT_EVENT, EVENT_ENQUIRY_URL } = await vite.ssrLoadModule("/src/features/events/EventsPage.js");
  const html = renderToStaticMarkup(React.createElement(EventsPage));
  assert.equal(NEXT_EVENT.date, null);
  assert.ok(html.includes(NEXT_EVENT.title));
  assert.ok(html.includes(NEXT_EVENT.status));
  assert.equal(new URL(EVENT_ENQUIRY_URL).searchParams.get("text"), NEXT_EVENT.enquiry);
  for (const content of [html, NEXT_EVENT.enquiry, PAGE_META.events.description]) {
    assert.doesNotMatch(content, /2026-12-03|3 December 2026|December Match Day|Venue and timings to follow/);
  }
  assert.match(NEXT_EVENT.enquiry, /once confirmed/);
  assert.match(PAGE_META.events.description, /once confirmed/);
});

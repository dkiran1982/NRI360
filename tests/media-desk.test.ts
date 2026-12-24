import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";
import { mediaDesk, desksReceive, groundRules, storyJourney, waysToWork } from "../lib/media-desk";
import { rootDomain } from "../lib/catalog";

test("the media desk lives on media.<root domain> and is not one of the verticals", () => {
  assert.equal(mediaDesk.host, `media.${rootDomain}`);
  assert.equal(mediaDesk.url, `https://media.${rootDomain}`);
  assert.equal(mediaDesk.path, "/media-desk");
});

test("the summary PDF the page links to is in public/", () => {
  assert.ok(mediaDesk.summaryPdf.startsWith("/media-desk/"));
  assert.ok(existsSync(`public${mediaDesk.summaryPdf}`));
});

test("proxy shows the media desk page at the media host root and leaves the main site alone", () => {
  const media = proxy(new NextRequest(`https://${mediaDesk.host}/`, { headers: { host: mediaDesk.host } }));
  assert.equal(media.headers.get("x-middleware-rewrite"), `https://${mediaDesk.host}${mediaDesk.path}`);
  const main = proxy(new NextRequest(`https://${rootDomain}/`, { headers: { host: rootDomain } }));
  assert.equal(main.headers.get("x-middleware-rewrite"), null);
});

test("the page keeps its promises: four steps, four ground rules, and nothing that guarantees coverage", () => {
  assert.equal(storyJourney.length, 4);
  assert.equal(groundRules.length, 4);
  assert.ok(desksReceive.length >= 6 && waysToWork.length >= 5);
  const copy = JSON.stringify([desksReceive, groundRules, storyJourney, waysToWork, mediaDesk.description]).toLowerCase();
  assert.ok(!/guaranteed coverage|we guarantee/.test(copy));
  assert.ok(copy.includes("never guaranteed") || copy.includes("never promise"));
});

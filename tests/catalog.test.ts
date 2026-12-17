import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { catalogPages, catalogServices, catalogVerticals, serviceFormLabel, serviceSlugs, verticalKeys } from "../lib/catalog";
import { serviceGroups } from "../lib/intake";
import { allPillars, pillars, services, verticals } from "../lib/services";

test("the API has an exact copy of the catalog (run `npm run sync:catalog` after editing it)", () => {
  assert.equal(readFileSync("backend/app/catalog.json", "utf8"), readFileSync("catalog/catalog.json", "utf8"));
});

test("five verticals in a fixed order, four with subdomains and PR Services on the main site", () => {
  assert.deepEqual(verticalKeys, ["career", "education", "wealth", "immigration", "media"]);
  assert.deepEqual(allPillars, verticalKeys);
  assert.equal(verticals.length, 4);
  assert.equal(pillars.wealth.href, "https://wealth.nri360hub.com");
  assert.equal(pillars.media.href, "/media");
});

test("service slugs are unique, kebab-case, and belong to a real vertical", () => {
  assert.equal(new Set(serviceSlugs).size, serviceSlugs.length);
  for (const s of catalogServices) {
    assert.match(s.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(verticalKeys.includes(s.vertical), s.slug);
    assert.ok(s.name.trim().length > 0 && !/[()]/.test(s.name), `${s.slug}: keep partner notes in "note", not in the name`);
  }
  for (const p of catalogPages) assert.ok(!serviceSlugs.includes(p.slug), `${p.slug} is both a page and a service`);
});

test("every service has a page: its own, or the page it points to", () => {
  const pageSlugs = new Set(services.map((s) => s.slug));
  for (const s of catalogServices) assert.ok(pageSlugs.has(s.page ?? s.slug), `${s.slug} has no page`);
  for (const p of services) assert.ok(serviceSlugs.includes(p.slug) || catalogPages.some((x) => x.slug === p.slug), `${p.slug} page is not in the catalog`);
});

test("the booking form offers every service exactly once, grouped by vertical in catalog order", () => {
  const offered = serviceGroups.flatMap((g) => g.options.map((o) => o.value));
  assert.deepEqual([...offered].sort(), [...serviceSlugs].sort());
  assert.deepEqual(serviceGroups.map((g) => g.group), catalogVerticals.map((v) => v.label));
  const niw = catalogServices.find((s) => s.slug === "niw-profile-building")!;
  assert.equal(serviceFormLabel(niw), "NIW Profile Building (green card, national interest waiver)");
});

test("the old wealth-property key is gone", () => {
  assert.ok(!allPillars.includes("wealth-property" as never));
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { pillars, serviceHref, services, servicesByPillar, verticals } from "../lib/services";
import { serviceGroups } from "../lib/intake";

test("the media hub is a pillar without a subdomain", () => {
  assert.equal(pillars.media.href, "/media");
  assert.equal(pillars.media.host, undefined);
  assert.ok(!verticals.includes("media" as never));
  assert.equal(verticals.length, 4);
});

test("the four PR services are filed under media and links stay on the main site", () => {
  assert.deepEqual(servicesByPillar("media").map((s) => s.slug), ["community-media-services", "personality-building-services", "pr-and-digital-marketing", "branding-strategies"]);
  assert.equal(serviceHref("media", "branding-strategies"), "/services/branding-strategies");
  assert.equal(serviceHref("career", "career-orchestration"), "https://careerorch.nri360hub.com/services/career-orchestration");
});

test("every service belongs to a known pillar and is offered in the intake form", () => {
  const offered = new Set(serviceGroups.flatMap((g) => g.options.map((o) => o.value)));
  // property-in-india is an overview page; the form offers its four property options instead.
  for (const s of services) {
    assert.ok(s.pillar in pillars, s.slug);
    if (s.slug !== "property-in-india") assert.ok(offered.has(s.slug), `${s.slug} missing from intake`);
  }
  const group = serviceGroups.find((g) => g.options.some((o) => o.value === "pr-and-digital-marketing"));
  assert.equal(group?.group, "PR Services");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { seoTitles, serviceTitles, audienceTitles, legalDescriptions } from "../lib/seo";
import { services } from "../lib/services";
import { audiences } from "../lib/content";
import { legalDocs } from "../lib/legal";
import { eventForLink } from "../lib/analytics";

const SUFFIX = " | NRI360".length;

test("every service and audience has a search title", () => {
  for (const s of services) assert.ok(serviceTitles[s.slug], `missing title for ${s.slug}`);
  for (const a of audiences) assert.ok(audienceTitles[a.slug], `missing title for ${a.slug}`);
});

test("titles are unique and fit in 60 characters with the site name", () => {
  const { home, ...inner } = seoTitles;
  assert.ok(home.length <= 60, "home title too long");
  const all = [home, ...Object.values(inner), ...Object.values(serviceTitles), ...Object.values(audienceTitles)];
  assert.equal(new Set(all).size, all.length, "duplicate title");
  for (const t of all.slice(1)) assert.ok(t.length + SUFFIX <= 60, `too long (${t.length + SUFFIX}): ${t}`);
});

test("every legal page has its own description of a useful length", () => {
  const seen = new Set<string>();
  for (const d of legalDocs) {
    const text = legalDescriptions[d.slug];
    assert.ok(text, `missing description for ${d.slug}`);
    assert.ok(text.length >= 70 && text.length <= 160, `bad length for ${d.slug}: ${text.length}`);
    assert.ok(!seen.has(text), "duplicate legal description");
    seen.add(text);
  }
});

test("link clicks map to analytics events", () => {
  assert.equal(eventForLink("tel:+12148920160")?.event, "Phone click");
  assert.equal(eventForLink("mailto:a@b.com")?.event, "Email click");
  assert.equal(eventForLink("https://wa.me/12148920160")?.event, "WhatsApp chat click");
  assert.equal(eventForLink("https://x.com/nri360")?.props?.network, "x.com");
  assert.equal(eventForLink("/media-desk/NRI360-PR-Services-Summary.pdf")?.event, "PDF download");
  assert.equal(eventForLink("/contact"), null);
});

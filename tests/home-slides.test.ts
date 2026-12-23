import assert from "node:assert/strict";
import { test } from "node:test";
import { homeSlides } from "../lib/home-slides";

test("the home page slideshow has one slide per vertical, in catalog order", () => {
  const slides = homeSlides();
  assert.deepEqual(slides.map((s) => s.key), ["career", "education", "wealth", "immigration", "media"]);
  for (const s of slides) {
    assert.ok(s.label && s.title && s.text, s.key);
    assert.ok(s.subcategories.length > 0, `${s.key} lists its subcategories`);
    assert.ok(s.href.startsWith("https://") || s.href.startsWith("/"), s.key);
  }
  assert.equal(slides[4].href, "/media");
  assert.equal(slides[2].href, "https://wealth.nri360hub.com");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { isSafeHref, parseArticleBody, parseInline, plainText } from "../lib/article-body";
import { blogCategories, blogCategoryName } from "../lib/catalog";
import { formatDate } from "../lib/blog";

test("headings, paragraphs and lists are recognised", () => {
  const blocks = parseArticleBody("## Step one\n\nCheck the title.\nThen the deed.\n\n- first\n- second\n\n1. one\n2. two\n\n### Small");
  assert.deepEqual(blocks.map((b) => b.kind), ["heading", "paragraph", "list", "list", "heading"]);
  assert.equal(blocks[0].kind === "heading" && blocks[0].level, 2);
  assert.equal(blocks[4].kind === "heading" && blocks[4].level, 3);
  const para = blocks[1];
  assert.equal(para.kind === "paragraph" && para.inlines[0].kind === "text" && para.inlines[0].text, "Check the title. Then the deed.");
  const bullets = blocks[2];
  assert.equal(bullets.kind === "list" && bullets.ordered, false);
  assert.equal(blocks[3].kind === "list" && blocks[3].ordered, true);
});

test("checklist items keep their ticked state", () => {
  const [list] = parseArticleBody("- [ ] Confirm eligibility\n- [x] Set a budget");
  assert.equal(list.kind, "list");
  if (list.kind === "list") assert.deepEqual(list.items.map((i) => i.checked), [false, true]);
});

test("bold text and safe links are kept; unsafe links become plain text", () => {
  const inlines = parseInline("See **this** and [our service](/services/property-in-india) or [site](https://example.com).");
  assert.deepEqual(inlines.filter((i) => i.kind !== "text").map((i) => i.kind), ["bold", "link", "link"]);
  const bad = parseInline("[click](javascript:alert(1)) and [data](data:text/html;base64,AAAA) and [proto](//evil.example)");
  assert.ok(bad.every((i) => i.kind === "text"));
  assert.equal(isSafeHref("https://nri360hub.com"), true);
  assert.equal(isSafeHref("http://insecure.example"), false);
  assert.equal(isSafeHref("/contact"), true);
  assert.equal(isSafeHref("//evil.example"), false);
});

test("raw HTML in an article is kept as text, never as markup", () => {
  const [p] = parseArticleBody("<script>alert(1)</script> hello");
  assert.equal(p.kind, "paragraph");
  assert.match(plainText("<img src=x onerror=alert(1)> hi"), /<img src=x onerror=alert\(1\)> hi/);
});

test("blog categories come from the catalog", () => {
  assert.equal(blogCategories.length, 7);
  assert.equal(blogCategoryName("property-in-india"), "Property in India");
  assert.equal(blogCategoryName("nope"), "");
  assert.equal(new Set(blogCategories.map((c) => c.slug)).size, blogCategories.length);
});

test("dates print the same everywhere", () => {
  assert.equal(formatDate("2026-12-24T23:30:00+00:00"), "December 24, 2026");
});

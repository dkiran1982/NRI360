import assert from "node:assert/strict";
import test from "node:test";
import { resourceGuides } from "../lib/content";
import {
  assessmentMessage, criterionKeys, eb1aCriteria, eb1aDisclaimer, eb1aExtraPaths, parseEvidenceParam, readAssessment,
} from "../lib/eb1a";

test("the ten EB-1A criteria are unique, each with evidence examples and a self-check prompt", () => {
  assert.equal(eb1aCriteria.length, 10);
  assert.equal(new Set(criterionKeys).size, 10);
  for (const c of eb1aCriteria) {
    assert.ok(c.evidence.length >= 2, `${c.key} has evidence examples`);
    assert.match(c.prompt, /^(I|My) /, `${c.key} prompt is first person`);
  }
});

test("arts-only criteria are tagged so science and tech visitors are not misled", () => {
  const arts = eb1aCriteria.filter((c) => c.relevance === "arts").map((c) => c.key).sort();
  assert.deepEqual(arts, ["commercial-success", "exhibitions"]);
  assert.ok(eb1aCriteria.filter((c) => c.relevance === "often").length >= 3);
});

test("the one-time award path, comparable evidence and the whole-record review are all explained", () => {
  const titles = eb1aExtraPaths.map((x) => x.title).join("|");
  assert.match(titles, /major award/i);
  assert.match(titles, /comparable evidence/i);
  assert.match(titles, /overall picture/i);
});

test("the reading depends on how many areas are marked, ignores unknown keys and never decides eligibility", () => {
  assert.equal(readAssessment([]).count, 0);
  assert.equal(readAssessment(["judging", "judging", "not-a-real-key"]).count, 1);
  assert.equal(readAssessment(criterionKeys).count, 10);
  assert.match(readAssessment(["awards", "judging", "scholarly-articles"]).heading, /3 areas/);
  assert.match(readAssessment([], true).heading, /major award/i);
  const buildNext = readAssessment(["judging"]).buildNext;
  assert.ok(!buildNext.includes("Judging the work of others"), "areas already marked are not suggested");
  assert.ok(buildNext.length > 0);
});

test("no wording in the self-check, guide or disclaimer decides eligibility or promises an outcome", () => {
  const readings = [0, 1, 2, 3, 5, 10].flatMap((n) => {
    const r = readAssessment(criterionKeys.slice(0, n));
    return [r.heading, r.text];
  });
  const major = readAssessment([], true);
  const text = [...readings, major.heading, major.text, ...eb1aExtraPaths.map((x) => x.text)].join(" ");
  assert.ok(!/\b(you are eligible|you qualify|you meet the|will be approved|guarantee[sd]?|likely to (be )?approved|chance of)\b/i.test(text));
  for (const phrase of ["not legal advice", "licensed immigration attorney", "USCIS"]) assert.ok(eb1aDisclaimer.includes(phrase), phrase);
});

test("only known criterion keys can travel through the contact link, so no free text rides along", () => {
  assert.deepEqual(parseEvidenceParam("judging,awards,<script>alert(1)</script>,judging"), ["judging", "awards"]);
  assert.deepEqual(parseEvidenceParam(undefined), []);
  assert.deepEqual(parseEvidenceParam(""), []);
  const msg = assessmentMessage(parseEvidenceParam("judging,../../etc/passwd"), true);
  assert.match(msg, /Judging the work of others/);
  assert.match(msg, /A major award/);
  assert.ok(!msg.includes("passwd"));
  assert.equal(assessmentMessage([], false), "");
});

test("the EB-1A evidence guide is listed as available on the resources page", () => {
  const g = resourceGuides.find((r) => r.slug === "eb1a-evidence-checklist");
  assert.equal(g?.href, "/resources/eb1a-evidence-checklist");
});

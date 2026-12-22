import assert from "node:assert/strict";
import test from "node:test";
import { audiences } from "../lib/content";
import { allServiceValues, getProfileApproach } from "../lib/intake";
import { getService, servicesByPillar } from "../lib/services";

const s = getService("tax-filing-help");

test("tax filing help is a Wealth & Property service, listed after financial management", () => {
  assert.ok(s, "service exists");
  assert.equal(s.pillar, "wealth");
  assert.equal(s.name, "Tax filing help");
  const slugs = servicesByPillar("wealth").map((x) => x.slug);
  assert.equal(slugs.indexOf("tax-filing-help"), slugs.indexOf("financial-management") + 1);
});

test("tax filing help has a full page: steps, FAQs, a partner note and a quote-only price", () => {
  assert.ok(s);
  assert.equal(s.steps.length, 4);
  assert.ok(s.faqs.length >= 5);
  assert.ok(s.includes.length >= 5);
  assert.ok(s.partnerNote);
  assert.equal(s.pricingKey, undefined, "no fixed price is shown; it is a request-a-quote service");
  assert.ok(s.faqs.some((f) => /request a quote/i.test(f.a)));
});

test("tax filing help never claims to give tax advice or to prepare or file returns", () => {
  assert.ok(s);
  const text = [s.summary, s.intro, ...s.includes, ...s.steps.map((x) => x.text), ...s.faqs.map((f) => f.a)].join(" ");
  assert.ok(!/\bwe (will |can )?(prepare|file|sign|submit|represent)\b/i.test(text), "no 'we prepare/file/sign' claims");
  assert.ok(!/guarantee|maximi[sz]e (your )?refund|save you (money|tax)|reduce your tax|avoid (paying )?tax/i.test(text), "no outcome or savings promises");
  const note = s.partnerNote ?? "";
  for (const phrase of ["not a tax preparer", "do not give tax or legal advice", "licensed", "deadlines", "passwords"]) {
    assert.ok(note.includes(phrase), `partner note mentions "${phrase}"`);
  }
});

test("tax filing help is offered in the intake form and linked from audiences", () => {
  assert.ok(allServiceValues.includes("tax-filing-help"), "offered in the intake form");
  const approach = getProfileApproach({
    services: ["tax-filing-help"], status: "Other", urgency: "", admLevel: "", admIntake: "", admField: "",
    propCity: "", propType: "", eb1aField: "", niwField: "", resArea: "", ivyFocus: "",
  });
  assert.ok(
    approach.steps.some((x) => x.service === "Tax filing help" && /licensed tax professional/.test(x.action)),
    "intake approach names the licensed professional",
  );
  assert.ok(audiences.some((a) => a.services.includes("tax-filing-help")));
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { allServiceValues, getProfileApproach, intakeSchema, looksSensitive } from "../lib/intake";

const validIntake = {
  name: "Test User",
  email: "test@example.com",
  phone: "+1 214 555 0100",
  services: ["property-buy"],
  consentContact: true,
  consentLegal: true,
};

test("validates a recognized service and applies intake defaults", () => {
  const result = intakeSchema.safeParse(validIntake);

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.contactPref, "WhatsApp");
    assert.equal(result.data.status, "Other");
  }
});

test("rejects unknown services and missing consent", () => {
  assert.equal(
    intakeSchema.safeParse({ ...validIntake, services: ["unknown-service"] }).success,
    false,
  );
  assert.equal(
    intakeSchema.safeParse({ ...validIntake, consentLegal: false }).success,
    false,
  );
});

test("provides service-specific guidance and flags sensitive numbers", () => {
  const approach = getProfileApproach({
    services: ["property-buy"],
    status: "Other",
    urgency: "",
    admLevel: "",
    admIntake: "",
    admField: "",
    propCity: "Hyderabad",
    propType: "Flat / apartment",
    eb1aField: "",
    niwField: "",
    resArea: "",
    ivyFocus: "",
  });

  assert.equal(approach.steps[0].service, "Buying a property");
  assert.match(approach.focus[0], /Flat \/ apartment · Hyderabad/);
  assert.equal(looksSensitive("SSN 123-45-6789"), true);
});

test("NIW profile building is selectable, accepted and summarized", () => {
  assert.ok(allServiceValues.includes("niw-profile-building"));
  const parsed = intakeSchema.safeParse({
    ...validIntake,
    services: ["niw-profile-building"],
    niwField: "Cybersecurity for healthcare systems",
    niwStage: "Building my profile",
  });
  assert.equal(parsed.success, true);

  const approach = getProfileApproach({
    services: ["niw-profile-building"],
    status: "H-1B",
    urgency: "",
    admLevel: "",
    admIntake: "",
    admField: "",
    propCity: "",
    propType: "",
    eb1aField: "",
    niwField: "Cybersecurity for healthcare systems",
    resArea: "",
    ivyFocus: "",
  });
  assert.match(approach.steps[0].service, /NIW Profile Building/);
  assert.match(approach.steps[0].action, /licensed attorney/);
  assert.match(approach.focus[0], /NIW field and endeavor: Cybersecurity/);
});

test("research and academic projects is selectable, accepted and summarized", () => {
  assert.ok(allServiceValues.includes("research-academic-projects"));
  const parsed = intakeSchema.safeParse({
    ...validIntake,
    services: ["research-academic-projects"],
    resArea: "Machine learning for climate data",
    resLevel: "Undergraduate",
  });
  assert.equal(parsed.success, true);

  const approach = getProfileApproach({
    services: ["research-academic-projects"],
    status: "F-1 / OPT / STEM OPT",
    urgency: "",
    admLevel: "",
    admIntake: "",
    admField: "",
    propCity: "",
    propType: "",
    eb1aField: "",
    niwField: "",
    resArea: "Machine learning for climate data",
    ivyFocus: "",
  });
  assert.match(approach.steps[0].service, /Research and academic projects/);
  assert.match(approach.steps[0].action, /authorship stay yours/);
  assert.match(approach.focus[0], /Research interest: Machine learning/);
});

test("Ivy League pathway is selectable, accepted and summarized", () => {
  assert.ok(allServiceValues.includes("ivy-league-pathway"));
  const parsed = intakeSchema.safeParse({
    ...validIntake,
    services: ["ivy-league-pathway"],
    ivyFocus: "Cornell, Penn; computer science",
    ivyLevel: "Grade 10",
  });
  assert.equal(parsed.success, true);

  const approach = getProfileApproach({
    services: ["ivy-league-pathway"],
    status: "Other",
    urgency: "",
    admLevel: "",
    admIntake: "",
    admField: "",
    propCity: "",
    propType: "",
    eb1aField: "",
    niwField: "",
    resArea: "",
    ivyFocus: "Cornell, Penn; computer science",
  });
  assert.match(approach.steps[0].service, /Pathway to Ivy League/);
  assert.match(approach.steps[0].action, /never guaranteed/);
  assert.match(approach.focus[0], /Target schools and interests: Cornell/);
});

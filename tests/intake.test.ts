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
  });
  assert.match(approach.steps[0].service, /NIW Profile Building/);
  assert.match(approach.steps[0].action, /licensed attorney/);
  assert.match(approach.focus[0], /NIW field and endeavor: Cybersecurity/);
});

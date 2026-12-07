import assert from "node:assert/strict";
import { test } from "node:test";
import { getProfileApproach, intakeSchema, looksSensitive } from "../lib/intake";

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
  });

  assert.equal(approach.steps[0].service, "Buying a property");
  assert.match(approach.focus[0], /Flat \/ apartment · Hyderabad/);
  assert.equal(looksSensitive("SSN 123-45-6789"), true);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { serviceGroups, serviceLabel } from "../lib/intake";
import { approvalExplanation, approvalText, progressText } from "../lib/portal-text";

test("every service shows its real name, never a title-cased slug", () => {
  assert.equal(serviceLabel("niw-profile-building"), "NIW Profile Building (green card, national interest waiver)");
  for (const group of serviceGroups) for (const o of group.options) assert.equal(serviceLabel(o.value), o.label);
  assert.equal(serviceLabel("something-new"), "something-new");
});

test("statuses are plain language", () => {
  assert.equal(approvalText("pending"), "Under review");
  assert.equal(approvalText("rejected"), "Not taken forward");
  assert.equal(progressText("qualified"), "In progress");
  assert.equal(progressText("contacted"), "We are in touch");
});

test("pending and rejected services explain themselves; approved needs no note", () => {
  assert.match(approvalExplanation("pending"), /email you when it is approved/);
  assert.match(approvalExplanation("rejected"), /Contact us/);
  assert.equal(approvalExplanation("approved"), "");
});

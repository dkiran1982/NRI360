import assert from "node:assert/strict";
import { test } from "node:test";
import { serviceGroups, serviceLabel } from "../lib/intake";
import { approvalExplanation, approvalText, progressText } from "../lib/portal-text";

test("every service shows its one standard name, never a title-cased slug", () => {
  assert.equal(serviceLabel("niw-profile-building"), "NIW Profile Building");
  assert.equal(serviceLabel("pr-and-digital-marketing"), "Digital marketing services");
  for (const group of serviceGroups) for (const o of group.options) assert.ok(o.label.startsWith(serviceLabel(o.value)), o.value);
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

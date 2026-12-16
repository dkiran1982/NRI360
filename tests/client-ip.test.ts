import assert from "node:assert/strict";
import { test } from "node:test";
import { clientIpFrom } from "../lib/client-ip";

test("uses the rightmost entry added by our proxy, not a spoofed leftmost one", () => {
  const headers = new Headers({ "x-forwarded-for": "1.2.3.4, 203.0.113.7" });
  assert.equal(clientIpFrom(headers), "203.0.113.7");
});

test("single entry and missing header", () => {
  assert.equal(clientIpFrom(new Headers({ "x-forwarded-for": "198.51.100.9" })), "198.51.100.9");
  assert.equal(clientIpFrom(new Headers()), null);
});

test("ignores a client-supplied x-real-ip", () => {
  assert.equal(clientIpFrom(new Headers({ "x-real-ip": "6.6.6.6" })), null);
});

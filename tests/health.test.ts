import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  delete process.env.NRI360_API_URL;
});

async function load() {
  // The route reads NRI360_API_URL at import time, so import a fresh copy per test.
  return import(`../app/api/health/route.ts?${Math.random()}`);
}

test("health is 200 and says so when the API answers", async () => {
  process.env.NRI360_API_URL = "http://api.test:8000";
  globalThis.fetch = (async () => new Response('{"ok":true}', { status: 200 })) as typeof fetch;
  const res = await (await load()).GET();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, web: true, api: true });
  assert.equal(res.headers.get("cache-control"), "no-store");
});

test("health is 503 when the API is down or errors", async () => {
  process.env.NRI360_API_URL = "http://api.test:8000";
  globalThis.fetch = (async () => { throw new Error("connect ECONNREFUSED"); }) as typeof fetch;
  let res = await (await load()).GET();
  assert.equal(res.status, 503);
  assert.equal((await res.json()).api, false);

  globalThis.fetch = (async () => new Response("{}", { status: 500 })) as typeof fetch;
  res = await (await load()).GET();
  assert.equal(res.status, 503);
});

test("health is 200 without an API configured (local dev) and leaks nothing else", async () => {
  const res = await (await load()).GET();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, web: true, api: "not-configured" });
});

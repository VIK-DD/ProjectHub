import { test } from "node:test";
import assert from "node:assert/strict";
import { isSameOrigin } from "../lib/same-origin";

const req = (headers: Record<string, string>) =>
  new Request("http://hub.local/api/backup", { method: "POST", headers });

test("same-origin and Origin-less requests are allowed", () => {
  assert.equal(isSameOrigin(req({ host: "hub.local", origin: "http://hub.local" })), true);
  assert.equal(isSameOrigin(req({ host: "hub.local" })), true);
});

test("cross-site and malformed Origins are refused", () => {
  assert.equal(isSameOrigin(req({ host: "hub.local", origin: "https://evil.example" })), false);
  assert.equal(isSameOrigin(req({ host: "hub.local", origin: "http://hub.local.evil.example" })), false);
  assert.equal(isSameOrigin(req({ host: "hub.local", origin: "null" })), false);
});

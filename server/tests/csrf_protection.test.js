"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");

const request = createTestClient(createApp());
const endpoint = "/api/part-f/api-keys";
const cookie = "auth_token=invalid-test-token";
const allowedOrigin = "http://localhost:3000";

async function send(headers = {}) {
  return request(endpoint, {
    method: "POST",
    headers: {
      cookie,
      ...headers,
    },
  });
}

describe("CSRF protection for cookie-authenticated mutations", () => {
  it("rejects a cookie-authenticated mutation when Origin is missing", async () => {
    const res = await send({
      "X-Requested-With": "XMLHttpRequest",
    });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).code, "CSRF_FORBIDDEN");
  });

  it("rejects an untrusted Origin", async () => {
    const res = await send({
      origin: "https://untrusted.example",
      "X-Requested-With": "XMLHttpRequest",
    });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).code, "CSRF_FORBIDDEN");
  });

  it("rejects a missing X-Requested-With header", async () => {
    const res = await send({ origin: allowedOrigin });
    assert.equal(res.status, 403);
    assert.equal((await res.json()).code, "CSRF_FORBIDDEN");
  });

  it("allows an approved Origin with X-Requested-With through the CSRF layer", async () => {
    const res = await send({
      origin: allowedOrigin,
      "X-Requested-With": "XMLHttpRequest",
    });
    // Invalid test credentials should be rejected by authentication, not CSRF.
    assert.notEqual(res.status, 403);
    assert.equal(res.status, 401);
  });

  it("does not impose cookie CSRF checks on Bearer-token requests", async () => {
    const res = await send({
      authorization: "Bearer invalid-test-token",
    });
    // The invalid Bearer token should reach authentication.
    assert.notEqual(res.status, 403);
    assert.equal(res.status, 401);
  });

  it("does not mistake a similarly named cookie for auth_token", async () => {
    const res = await request(endpoint, {
      method: "POST",
      headers: {
        cookie: "not_auth_token=invalid-test-token",
      },
    });
    assert.notEqual(res.status, 403);
    assert.equal(res.status, 401);
  });

  it("does not impose cookie CSRF checks when no auth cookie is present", async () => {
    const res = await request(endpoint, { method: "POST" });
    assert.notEqual(res.status, 403);
    assert.equal(res.status, 401);
  });
});

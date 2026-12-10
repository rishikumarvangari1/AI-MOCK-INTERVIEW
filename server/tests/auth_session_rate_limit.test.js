const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");

describe("Authentication session rate limiting", () => {
  it("allows repeated session reads without consuming credential-attempt limits", async () => {
    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 100, authMax: 1 },
    });
    const request = createTestClient(app);

    for (let i = 0; i < 35; i += 1) {
      const response = await request("/api/auth/me");
      assert.equal(response.status, 401);
    }
  });

  it("continues rate limiting credential submissions", async () => {
    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 100, authMax: 1 },
    });
    const request = createTestClient(app);
    const options = {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "invalid", password: "x" }),
    };

    const first = await request("/api/auth/register", options);
    const second = await request("/api/auth/register", options);

    assert.equal(first.status, 400);
    assert.equal(second.status, 429);
  });
});

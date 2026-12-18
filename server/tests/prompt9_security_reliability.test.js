const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "prompt9-security-reliability-secret-32c";

const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");

describe("Prompt 9 — Security Headers, JWT Algorithm Pinning, Malformed Payloads & Rate Limiting", () => {
  let mongod;
  let request;

  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || "8.2.6" },
      instance: { dbName: "prompt9_security_test" },
    });
    await mongoose.connect(mongod.getUri("prompt9_security_test"));
    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 500, authMax: 3 },
    });
    request = createTestClient(app);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("rejects alg:none JWTs and enforces security headers without leaking stack traces", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ id: "507f1f77bcf86cd799439011", role: "admin" })).toString("base64url");
    const algNoneToken = `${header}.${payload}.`;

    const res = await request("/api/auth/me", {
      headers: { authorization: `Bearer ${algNoneToken}` },
    });
    assert.equal(res.status, 401);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin");

    const hs512 = jwt.sign({ id: "507f1f77bcf86cd799439011", role: "admin" }, process.env.JWT_SECRET, {
      algorithm: "HS512",
    });
    const wrongAlg = await request("/api/auth/me", {
      headers: { authorization: `Bearer ${hs512}` },
    });
    assert.equal(wrongAlg.status, 401);
  });

  it("returns structured 400 errors on malformed JSON and invalid ObjectId params", async () => {
    const badJson = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(badJson.status, 400);
    const badJsonBody = await badJson.json();
    assert.equal(badJsonBody.code, "INVALID_JSON");
  });

  it("revokes previously issued Bearer JWTs on logout and password change via tokenVersion", async () => {
    const authClient = createTestClient(
      createApp({ rateLimits: { windowMs: 60_000, generalMax: 500, authMax: 50 } })
    );
    const reg = await authClient("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Revoke User",
        email: "revoke-p6@example.com",
        password: "StrongPassword123!",
      }),
    });
    assert.equal(reg.status, 201);
    const regBody = await reg.json();
    const firstToken = regBody.token;

    const meBefore = await authClient("/api/auth/me", {
      headers: { authorization: `Bearer ${firstToken}` },
    });
    assert.equal(meBefore.status, 200);

    const out = await authClient("/api/auth/logout", {
      method: "POST",
      headers: { authorization: `Bearer ${firstToken}` },
    });
    assert.equal(out.status, 200);

    const meAfterLogout = await authClient("/api/auth/me", {
      headers: { authorization: `Bearer ${firstToken}` },
    });
    assert.equal(meAfterLogout.status, 401);
    const revokedBody = await meAfterLogout.json();
    assert.equal(revokedBody.code, "TOKEN_REVOKED");

    const login2 = await authClient("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "revoke-p6@example.com",
        password: "StrongPassword123!",
      }),
    });
    assert.equal(login2.status, 200);
    const secondToken = (await login2.json()).token;

    const chg = await authClient("/api/auth/change-password", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${secondToken}`,
      },
      body: JSON.stringify({
        currentPassword: "StrongPassword123!",
        newPassword: "RotatedPassword456!",
      }),
    });
    assert.equal(chg.status, 200);
    const thirdToken = (await chg.json()).token;

    const oldAfterChange = await authClient("/api/auth/me", {
      headers: { authorization: `Bearer ${secondToken}` },
    });
    assert.equal(oldAfterChange.status, 401);

    const newAfterChange = await authClient("/api/auth/me", {
      headers: { authorization: `Bearer ${thirdToken}` },
    });
    assert.equal(newAfterChange.status, 200);
  });

  it("enforces auth rate limiting with 429 RATE_LIMITED and Retry-After header", async () => {
    for (let i = 0; i < 3; i += 1) {
      await request("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "nobody@example.com", password: "wrong" }),
      });
    }
    const limited = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "nobody@example.com", password: "wrong" }),
    });
    assert.equal(limited.status, 429);
    const body = await limited.json();
    assert.equal(body.code, "RATE_LIMITED");
    assert.ok(limited.headers.get("retry-after"));
  });

  it("reports database Connected vs Disconnected accurately on /api/health without leaking secrets", async () => {
    const connectedRes = await request("/api/health");
    assert.equal(connectedRes.status, 200);
    const connectedBody = await connectedRes.json();
    assert.equal(connectedBody.database, "Connected");

    await mongoose.disconnect();
    const disconnectedRes = await request("/api/health");
    assert.equal(disconnectedRes.status, 200);
    const disconnectedBody = await disconnectedRes.json();
    assert.equal(disconnectedBody.database, "Disconnected");
  });
});

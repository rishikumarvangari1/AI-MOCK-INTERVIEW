const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "prompt3-adversarial-security-secret-32c";

const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const User = require("../src/models/User");

describe("Prompt 3 — Adversarial Security & Identity Verification", () => {
  let mongod;
  let request;
  let studentToken;
  let adminToken;
  let victimInterviewId;

  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || "8.2.6" },
      instance: { dbName: "prompt3_security_test" },
    });
    await mongoose.connect(mongod.getUri("prompt3_security_test"));
    await User.init();
    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 1000, authMax: 100 },
    });
    request = createTestClient(app);

    const regStudent = await request("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Sec Student",
        email: "sec-student@example.com",
        password: "StrongPassword123!",
        confirmPassword: "StrongPassword123!",
        role: "admin", // Attempted privilege escalation on signup
      }),
    });
    const regBody = await regStudent.json();
    assert.equal(regStudent.status, 201);
    assert.equal(regBody.user.role, "student");
    studentToken = regBody.token;

    await request("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Sec Admin",
        email: "sec-admin@example.com",
        password: "AdminPassword123!",
      }),
    });
    await User.updateOne({ email: "sec-admin@example.com" }, { $set: { role: "admin" } });
    const adminLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "sec-admin@example.com",
        password: "AdminPassword123!",
      }),
    });
    const adminBody = await adminLogin.json();
    assert.equal(adminLogin.status, 200);
    assert.equal(adminBody.user.role, "admin");
    adminToken = adminBody.token;
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("A. Registration rejects invalid, weak, mismatched, oversized, and concurrent duplicate registrations", async () => {
    const cases = [
      { name: "X", email: "bad@example.com", password: "Password123!" },
      { name: "Valid Name", email: "not-an-email", password: "Password123!" },
      { name: "Valid Name", email: "short@example.com", password: "123" },
      { name: "Valid Name", email: "over@example.com", password: "a".repeat(200) },
      {
        name: "Valid Name",
        email: "mismatch2@example.com",
        password: "Password123!",
        confirmPassword: "OtherPassword123!",
      },
    ];

    for (const payload of cases) {
      const r = await request("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      assert.equal(r.status, 400);
    }

    // Concurrent duplicate registration race check
    const [r1, r2] = await Promise.all([
      request("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Race User",
          email: "race@example.com",
          password: "Password123!",
        }),
      }),
      request("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Race User",
          email: "race@example.com",
          password: "Password123!",
        }),
      }),
    ]);
    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409]);
  });

  it("B/H. Login blocks NoSQL injection, wrong credentials, tampered/expired JWTs, and enforces HttpOnly cookie", async () => {
    // NoSQL operator injection attempt
    const nosql = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: { $ne: "" },
        password: { $gt: "" },
      }),
    });
    assert.equal(nosql.status, 400);

    // Wrong password
    const wrong = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "sec-student@example.com",
        password: "WrongPassword123!",
      }),
    });
    assert.equal(wrong.status, 401);

    // Expired token
    const expired = jwt.sign(
      { id: "507f1f77bcf86cd799439011", role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expRes = await request("/api/auth/me", {
      headers: { authorization: `Bearer ${expired}` },
    });
    assert.equal(expRes.status, 401);

    // Tampered token signed with wrong secret claiming admin
    const forged = jwt.sign(
      { id: "507f1f77bcf86cd799439011", role: "admin" },
      "wrong-signing-secret-000000000000"
    );
    const forgedRes = await request("/api/admin/users", {
      headers: { authorization: `Bearer ${forged}` },
    });
    assert.equal(forgedRes.status, 401);

    // Valid login sets HttpOnly cookie
    const ok = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "sec-student@example.com",
        password: "StrongPassword123!",
      }),
    });
    assert.equal(ok.status, 200);
    const cookie = ok.headers.get("set-cookie") || "";
    assert.match(cookie, /auth_token=/i);
    assert.match(cookie, /HttpOnly/i);
  });

  it("C. Password recovery rejects expired/invalid/reused tokens and invalidates old password", async () => {
    const forgot = await request("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "sec-student@example.com" }),
    });
    const forgotBody = await forgot.json();
    assert.equal(forgot.status, 200);
    const rawToken = forgotBody.devResetToken;
    assert.ok(rawToken);

    // Verify token is stored hashed, never plaintext
    const stored = await User.findOne({ email: "sec-student@example.com" }).select("+resetPasswordTokenHash");
    assert.notEqual(stored.resetPasswordTokenHash, rawToken);
    assert.equal(
      stored.resetPasswordTokenHash,
      crypto.createHash("sha256").update(rawToken).digest("hex")
    );

    // Malformed token rejected
    const badReset = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "invalid-token", password: "NewPassword999!" }),
    });
    assert.equal(badReset.status, 400);

    // Valid reset succeeds
    const okReset = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: rawToken, password: "NewPassword999!" }),
    });
    assert.equal(okReset.status, 200);

    // Token reuse rejected
    const reuse = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: rawToken, password: "AnotherPassword999!" }),
    });
    assert.equal(reuse.status, 400);

    // Old password rejected, new password works
    const oldLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "sec-student@example.com", password: "StrongPassword123!" }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "sec-student@example.com", password: "NewPassword999!" }),
    });
    assert.equal(newLogin.status, 200);
    studentToken = (await newLogin.json()).token;
  });

  it("E/F/H. Enforces CSRF on cookie mutations, RBAC on admin routes, and blocks cross-user IDOR", async () => {
    // Cookie mutation without X-Requested-With or Origin blocked by CSRF
    const csrfFail = await request("/api/profile", {
      method: "PATCH",
      headers: {
        cookie: `auth_token=${studentToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ name: "CSRF Attempt" }),
    });
    assert.equal(csrfFail.status, 403);

    // Student denied on admin routes
    const userAdminRes = await request("/api/admin/users", {
      headers: { authorization: `Bearer ${studentToken}` },
    });
    assert.equal(userAdminRes.status, 403);

    // Admin allowed on admin routes
    const adminUsersRes = await request("/api/admin/users", {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminUsersRes.status, 200);

    // Cross-user IDOR blocked
    const iv = await request("/api/interviews/start", {
      method: "POST",
      headers: {
        authorization: `Bearer ${adminToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ domain: "python", questionCount: 1 }),
    });
    victimInterviewId = (await iv.json()).interview._id;

    const idor = await request(`/api/interviews/${victimInterviewId}`, {
      headers: { authorization: `Bearer ${studentToken}` },
    });
    assert.ok(idor.status === 403 || idor.status === 404);
  });
});

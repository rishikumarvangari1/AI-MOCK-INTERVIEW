const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "prompt6-feature-gap-test-secret-32c";

const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const User = require("../src/models/User");
const Interview = require("../src/models/Interview");

describe("Prompt 6 — Authenticated Change Password & Admin Interview Monitoring", () => {
  let mongod;
  let request;
  let studentToken;
  let adminToken;
  let studentId;

  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || "8.2.6" },
      instance: { dbName: "prompt6_feature_gaps_test" },
    });
    await mongoose.connect(mongod.getUri("prompt6_feature_gaps_test"));
    await User.init();

    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 1000, authMax: 100 },
    });
    request = createTestClient(app);

    const regStudent = await request("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Prompt6 Student",
        email: "p6-student@example.com",
        password: "InitialPassword123!",
      }),
    });
    const studentBody = await regStudent.json();
    assert.equal(regStudent.status, 201);
    studentToken = studentBody.token;
    studentId = studentBody.user.id;

    await request("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Prompt6 Admin",
        email: "p6-admin@example.com",
        password: "AdminPassword123!",
      }),
    });
    await User.updateOne({ email: "p6-admin@example.com" }, { $set: { role: "admin" } });
    const adminLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "p6-admin@example.com",
        password: "AdminPassword123!",
      }),
    });
    const adminBody = await adminLogin.json();
    assert.equal(adminLogin.status, 200);
    adminToken = adminBody.token;

    await Interview.create([
      {
        userId: studentId,
        domain: "Backend Engineering",
        difficulty: "intermediate",
        interviewType: "technical",
        isComplete: true,
        score: 84,
        questionCount: 2,
        questionsAnswered: 2,
        questions: [
          { id: 1, text: "Explain REST" },
          { id: 2, text: "Explain indexes" },
        ],
        answers: ["Stateless HTTP architecture", "B-tree lookup optimization"],
      },
      {
        userId: studentId,
        domain: "Frontend Engineering",
        difficulty: "beginner",
        interviewType: "technical",
        isComplete: false,
        score: 0,
        questionCount: 2,
        questionsAnswered: 1,
        integrityEvents: [
          { type: "tab_switch", detail: "Switched tab" },
          { type: "tab_switch", detail: "Switched tab again" },
        ],
        questions: [
          { id: 1, text: "Explain DOM" },
          { id: 2, text: "Explain CSS Grid" },
        ],
        answers: ["Tree representation", ""],
      },
    ]);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("changes password when currentPassword matches, invalidates old password, and rejects bad inputs", async () => {
    const unauth = await request("/api/auth/change-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        currentPassword: "InitialPassword123!",
        newPassword: "UpdatedPassword123!",
      }),
    });
    assert.equal(unauth.status, 401);

    const wrongCurr = await request("/api/auth/change-password", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        currentPassword: "WrongPassword!",
        newPassword: "UpdatedPassword123!",
      }),
    });
    assert.equal(wrongCurr.status, 401);

    const samePass = await request("/api/auth/change-password", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        currentPassword: "InitialPassword123!",
        newPassword: "InitialPassword123!",
      }),
    });
    assert.equal(samePass.status, 400);

    const ok = await request("/api/auth/change-password", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        currentPassword: "InitialPassword123!",
        newPassword: "UpdatedPassword123!",
        confirmNewPassword: "UpdatedPassword123!",
      }),
    });
    assert.equal(ok.status, 200);
    studentToken = (await ok.json()).token;

    const oldLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "p6-student@example.com",
        password: "InitialPassword123!",
      }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "p6-student@example.com",
        password: "UpdatedPassword123!",
      }),
    });
    assert.equal(newLogin.status, 200);
  });

  it("enforces admin RBAC on GET /api/admin/interviews and filters interview monitoring records", async () => {
    const forbidden = await request("/api/admin/interviews", {
      headers: { authorization: `Bearer ${studentToken}` },
    });
    assert.equal(forbidden.status, 403);

    const allRes = await request("/api/admin/interviews", {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert.equal(allRes.status, 200);
    const allBody = await allRes.json();
    assert.equal(allBody.total, 2);
    assert.equal(allBody.interviews[0].questions, undefined);

    const inProgRes = await request("/api/admin/interviews?status=in_progress", {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert.equal(inProgRes.status, 200);
    const inProgBody = await inProgRes.json();
    assert.equal(inProgBody.total, 1);
    assert.equal(inProgBody.interviews[0].answeredCount, 1);
    assert.equal(inProgBody.interviews[0].questionCount, 2);
    assert.equal(inProgBody.interviews[0].tabSwitchCount, 2);
    assert.equal(inProgBody.interviews[0].integrityRisk, "medium");
  });

  it("prevents privilege escalation on PATCH /api/profile and enforces RBAC across all admin endpoints", async () => {
    const patchRes = await request("/api/profile", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({
        name: "Prompt6 Student Updated",
        role: "admin",
        tokenVersion: 999,
      }),
    });
    assert.equal(patchRes.status, 200);
    const dbStudent = await User.findById(studentId).lean();
    assert.equal(dbStudent.role, "student");

    const selfEsc = await request(`/api/admin/users/${studentId}/role`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${studentToken}`,
      },
      body: JSON.stringify({ role: "admin" }),
    });
    assert.equal(selfEsc.status, 403);

    for (const path of [
      "/api/admin/overview",
      "/api/admin/users",
      "/api/admin/interviews",
      "/api/admin/audit-logs",
      "/api/admin/question-bank",
    ]) {
      const unauth = await request(path);
      assert.equal(unauth.status, 401);
      const studentRes = await request(path, {
        headers: { authorization: `Bearer ${studentToken}` },
      });
      assert.equal(studentRes.status, 403);
      const adminRes = await request(path, {
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(adminRes.status, 200);
    }
  });
});

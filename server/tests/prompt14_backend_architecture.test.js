const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const User = require("../src/models/User");
const LessonProgress = require("../src/models/LessonProgress");
const Activity = require("../src/models/Activity");

describe("Prompt 14 — Backend Architecture, API Contracts, Security & Error Handling", () => {
  let server;
  let baseUrl;
  let studentToken;
  const studentId = new mongoose.Types.ObjectId().toString();
  const originals = {};

  before(async () => {
    originals.userFindById = User.findById;
    originals.progressFind = LessonProgress.find;
    originals.progressUpdate = LessonProgress.findOneAndUpdate;
    originals.activityCreate = Activity.create;

    User.findById = (id) => ({
      select: async () =>
        id === studentId
          ? { _id: studentId, id: studentId, name: "BackendTester", email: "be@example.com", role: "student", tokenVersion: 0 }
          : null,
    });
    LessonProgress.find = () => ({ lean: async () => [] });
    LessonProgress.findOneAndUpdate = async (filter, update) => ({
      userId: filter.userId,
      languageId: filter.languageId,
      lessonId: filter.lessonId,
      ...(update.$set || {}),
    });
    Activity.create = async () => ({});

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = "test-jwt-secret-for-prompt14-backend-tests-0123456";
    }
    studentToken = jwt.sign(
      { id: studentId, role: "student", tokenVersion: 0 },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "1h" }
    );
  });

  after(async () => {
    User.findById = originals.userFindById;
    LessonProgress.find = originals.progressFind;
    LessonProgress.findOneAndUpdate = originals.progressUpdate;
    Activity.create = originals.activityCreate;
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  it("returns structured health, version, 50 domains, and 404 ROUTE_NOT_FOUND without leaking secrets", async () => {
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");
    assert.equal(health.headers.get("x-frame-options"), "DENY");
    assert.ok(health.headers.get("x-request-id"));
    const healthText = await health.text();
    assert.ok(!healthText.includes("JWT_SECRET") && !healthText.includes("mongodb+srv"));

    const version = await (await fetch(`${baseUrl}/api/version`)).json();
    assert.equal(version.success, true);

    const domains = await (await fetch(`${baseUrl}/api/domains`)).json();
    assert.equal(domains.count, 50);

    const notFound = await fetch(`${baseUrl}/api/nonexistent-endpoint-xyz`);
    assert.equal(notFound.status, 404);
    const nfBody = await notFound.json();
    assert.equal(nfBody.success, false);
    assert.equal(nfBody.code, "ROUTE_NOT_FOUND");
    assert.ok(nfBody.requestId);
  });

  it("enforces 401 authentication across all major protected API surfaces", async () => {
    const protectedEndpoints = [
      "/api/dashboard/summary",
      "/api/interviews/history",
      "/api/career/overview",
      "/api/recruiter/history",
      "/api/challenges",
      "/api/learning-lab/languages",
      "/api/learning-lab/domains",
      "/api/learning-lab/labs",
      "/api/analytics/overview",
      "/api/admin/overview",
    ];

    for (const ep of protectedEndpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.equal(res.status, 401, `${ep} should require authentication`);
    }
  });

  it("enforces 400 INVALID_ID on malformed ObjectId params across interview, recruiter, and challenge routes", async () => {
    for (const ep of [
      "/api/interviews/not-an-object-id/results",
      "/api/recruiter/not-an-object-id",
      "/api/challenges/not-an-object-id",
    ]) {
      const res = await fetch(`${baseUrl}${ep}`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      assert.equal(res.status, 400, `${ep} should reject invalid ObjectId`);
      const body = await res.json();
      assert.equal(body.code, "INVALID_ID");
    }
  });

  it("ignores client-supplied score, status, or mastered claims on assessment and lab validation endpoints", async () => {
    const assessRes = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${studentToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "language",
        trackId: "javascript",
        itemId: "js-abs-1",
        mcqAnswers: [0, 2], // deliberately wrong
        shortAnswer: "Just guessing without explaining anything useful.",
        overallScore: 100,
        status: "mastered",
        mastered: true,
        completed: true,
      }),
    });
    assert.equal(assessRes.status, 200);
    const assessBody = await assessRes.json();
    assert.equal(assessBody.status, "attempted");
    assert.equal(assessBody.mastered, false);
    assert.equal(assessBody.completed, false);
    assert.ok(assessBody.overallScore < 70);
  });
});

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "e2e-journeys-test-secret-at-least-32-chars";

const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const { setProviderOverride } = require("../src/services/aiService");

describe("End-to-End User Journeys (MongoMemoryServer)", () => {
  let mongod;
  let request;
  let userAToken;
  let userAInterviewId;

  before(async () => {
    mongod = await MongoMemoryServer.create({
      instance: { dbName: "e2e_journeys_test" },
    });
    await mongoose.connect(mongod.getUri("e2e_journeys_test"));
    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 1000, authMax: 100 },
    });
    request = createTestClient(app);

    setProviderOverride(async (messages) => {
      const promptText = JSON.stringify(messages);
      if (promptText.includes("evaluations")) {
        return JSON.stringify({
          evaluations: [
            {
              questionId: 1,
              semanticRelevance: 86,
              technicalCorrectness: 88,
              completeness: 84,
              clarity: 85,
              practicalApplication: 85,
              strengths: ["Clear explanation of REST principles"],
              missingConcepts: ["Idempotency keys"],
              improvementTip: "Mention HTTP status codes and idempotency.",
            },
          ],
        });
      }
      if (promptText.includes("atsReport") || promptText.includes("overallScore")) {
        return JSON.stringify({
          overallScore: 84,
          summary: "Solid backend engineering resume.",
          strengths: ["Node.js", "MongoDB"],
          gaps: ["Kubernetes"],
        });
      }
      return JSON.stringify({
        questions: [
          {
            id: 1,
            text: "How do you design idempotent REST APIs in Node.js?",
            level: "intermediate",
            topic: "Backend Architecture",
            expectedConcepts: ["PUT/DELETE semantics", "Idempotency-Key"],
            referenceAnswer: "Use idempotency keys and deterministic state transitions.",
          },
        ],
      });
    });
  });

  after(async () => {
    setProviderOverride(null);
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("JOURNEY 1: Register -> Login -> Dashboard", async () => {
    const regRes = await request("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Journey User A",
        email: "journey-a@example.com",
        password: "Password123!",
        confirmPassword: "Password123!",
      }),
    });
    assert.equal(regRes.status, 201);

    const loginRes = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "journey-a@example.com",
        password: "Password123!",
      }),
    });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    assert.ok(loginBody.token);
    userAToken = loginBody.token;

    const dashRes = await request("/api/dashboard/summary", {
      headers: { authorization: `Bearer ${userAToken}` },
    });
    const dashBody = await dashRes.json();
    assert.equal(dashRes.status, 200);
    assert.equal(dashBody.stats.totalInterviews, 0);
  });

  it("JOURNEY 2: Login -> Create interview -> Answer -> Complete -> View results", async () => {
    const startRes = await request("/api/interviews/start", {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        domain: "backend",
        difficulty: "intermediate",
        questionCount: 1,
        mode: "structured",
      }),
    });
    const startBody = await startRes.json();
    assert.equal(startRes.status, 201);
    userAInterviewId = startBody.interview._id || startBody.interview.id;
    assert.ok(userAInterviewId);

    const ansRes = await request(`/api/interviews/${userAInterviewId}/answer`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        questionIndex: 0,
        answer: "Use an Idempotency-Key header stored atomically with the request result in MongoDB.",
      }),
    });
    assert.equal(ansRes.status, 200);

    const compRes = await request(`/api/interviews/${userAInterviewId}/complete`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ durationSeconds: 120 }),
    });
    const compBody = await compRes.json();
    assert.equal(compRes.status, 200);
    assert.ok(typeof compBody.interview.score === "number");
  });

  it("JOURNEY 3: Upload resume -> Retrieve resume -> Use resume for interview", async () => {
    const boundary = "----E2EBoundary12345";
    const resumeText =
      "Journey User A\nBackend Engineer\nEmail: journey-a@example.com\nSummary: Experienced Backend Engineer building scalable Node.js, Express, TypeScript, and MongoDB microservices.\nExperience: Software Engineer at Acme Corp (2023-2025) - Designed idempotent REST APIs, reduced latency by 35%, implemented JWT authentication and automated tests.\nEducation: B.Tech Computer Science\nSkills: Node.js, Express, MongoDB, TypeScript, Docker, Redis.\n";
    const multipartBody = Buffer.from(
      `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="resume"; filename="journey-resume.txt"\r\n` +
        `Content-Type: text/plain\r\n\r\n` +
        `${resumeText}\r\n` +
        `--${boundary}--\r\n`,
      "utf8"
    );

    const upRes = await request("/api/resume/upload", {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": `multipart/form-data; boundary=${boundary}`,
      },
      body: multipartBody,
    });
    assert.equal(upRes.status, 201);

    const getRes = await request("/api/resume/me", {
      headers: { authorization: `Bearer ${userAToken}` },
    });
    const getBody = await getRes.json();
    assert.equal(getRes.status, 200);
    assert.equal(getBody.resume.originalName, "journey-resume.txt");

    const ivRes = await request("/api/interviews/start", {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        domain: "backend",
        difficulty: "intermediate",
        questionCount: 1,
        useResume: true,
      }),
    });
    assert.equal(ivRes.status, 201);
  });

  it("JOURNEY 4: View history -> Open previous interview -> Review feedback", async () => {
    const histRes = await request("/api/interviews/history?status=completed", {
      headers: { authorization: `Bearer ${userAToken}` },
    });
    const histBody = await histRes.json();
    assert.equal(histRes.status, 200);
    assert.ok(histBody.count >= 1);

    const detailRes = await request(`/api/interviews/${userAInterviewId}`, {
      headers: { authorization: `Bearer ${userAToken}` },
    });
    const detailBody = await detailRes.json();
    assert.equal(detailRes.status, 200);
    assert.equal(detailBody.interview.isComplete, true);
  });
});

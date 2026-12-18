const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "prompt2-advanced-features-secret-32-chars";

const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const { setProviderOverride } = require("../src/services/aiService");
const { computeNextAdaptiveDifficulty } = require("../src/services/interviewEvaluationEngine");

describe("Prompt 2 — Adaptive Engine, AI Recruiter Simulator & Peer Challenge Arena", () => {
  let mongod;
  let request;
  let userAToken;
  let userBToken;
  let userCToken;

  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: { version: process.env.MONGOMS_VERSION || "8.2.6" },
      instance: { dbName: "prompt2_advanced_test" },
    });
    await mongoose.connect(mongod.getUri("prompt2_advanced_test"));
    const app = createApp({
      rateLimits: { windowMs: 60_000, generalMax: 1000, authMax: 100 },
    });
    request = createTestClient(app);

    setProviderOverride(async () =>
      JSON.stringify({
        communicationScore: 84,
        clarityScore: 82,
        feedback: "Well-structured response with clear project details.",
        question: "Welcome to the screening. Walk me through your core technical background.",
      })
    );

    const registerUser = async (name, email) => {
      const res = await request("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password: "Password123!" }),
      });
      const body = await res.json();
      assert.equal(res.status, 201);
      return body.token;
    };

    userAToken = await registerUser("User A", "p2-a@example.com");
    userBToken = await registerUser("User B", "p2-b@example.com");
    userCToken = await registerUser("User C", "p2-c@example.com");
  });

  after(async () => {
    setProviderOverride(null);
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("Adaptive Engine steps difficulty up on strong answers and down on incomplete answers", () => {
    const up1 = computeNextAdaptiveDifficulty(
      "beginner",
      "Java uses the JVM bytecode verifier, classloaders, and generational garbage collection with G1GC to manage heap memory safely.",
      ["JVM", "garbage collection"]
    );
    assert.equal(up1, "intermediate");

    const up2 = computeNextAdaptiveDifficulty(
      up1,
      "ReentrantLock supports fair lock acquisition, tryLock timeouts, and multiple Condition objects whereas synchronized uses intrinsic monitor locks.",
      ["ReentrantLock", "synchronized"]
    );
    assert.equal(up2, "advanced");

    const down1 = computeNextAdaptiveDifficulty("advanced", "I don't know", ["JVM"]);
    assert.equal(down1, "intermediate");

    const down2 = computeNextAdaptiveDifficulty("intermediate", "skip", ["JVM"]);
    assert.equal(down2, "beginner");
  });

  it("AI Recruiter Simulator runs screening lifecycle and enforces user isolation", async () => {
    const startRes = await request("/api/recruiter/start", {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ candidateRole: "Java Developer", experienceTier: "fresher" }),
    });
    const startBody = await startRes.json();
    assert.equal(startRes.status, 201);
    const sessionId = startBody.session._id;

    const ansRes = await request(`/api/recruiter/${sessionId}/answer`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        answer: "I graduated in Computer Science and built a Spring Boot REST API project improving query speed by 40%.",
      }),
    });
    const ansBody = await ansRes.json();
    assert.equal(ansRes.status, 200);
    assert.equal(ansBody.nextStage, "education");

    const compRes = await request(`/api/recruiter/${sessionId}/complete`, {
      method: "POST",
      headers: { authorization: `Bearer ${userAToken}` },
    });
    const compBody = await compRes.json();
    assert.equal(compRes.status, 200);
    assert.ok(compBody.summary.overallScore > 0);

    const crossRes = await request(`/api/recruiter/${sessionId}`, {
      headers: { authorization: `Bearer ${userBToken}` },
    });
    assert.equal(crossRes.status, 404);
  });

  it("Peer Challenge Arena supports create, invite-code join, ranking, leaderboard & blocks unauthorized user", async () => {
    const createRes = await request("/api/challenges", {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        title: "Java Concurrency Duel",
        domainId: "java",
        difficulty: "intermediate",
        questionCount: 2,
        visibility: "invite",
      }),
    });
    const createBody = await createRes.json();
    assert.equal(createRes.status, 201);
    const challengeId = createBody.challenge.id;
    const inviteCode = createBody.challenge.inviteCode;

    // Unauthorized User C cannot view or join without invite code
    const unauthView = await request(`/api/challenges/${challengeId}`, {
      headers: { authorization: `Bearer ${userCToken}` },
    });
    assert.equal(unauthView.status, 403);

    const badJoin = await request(`/api/challenges/${challengeId}/join`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userCToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ inviteCode: "WRONGCODE" }),
    });
    assert.equal(badJoin.status, 403);

    // User B joins with valid inviteCode
    const joinRes = await request(`/api/challenges/${challengeId}/join`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userBToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ inviteCode }),
    });
    assert.equal(joinRes.status, 200);

    // Both submit answers
    const subA = await request(`/api/challenges/${challengeId}/submit`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        answers: [
          "Java separates stack memory for method frames and heap memory for objects managed by garbage collection.",
          "ConcurrentHashMap uses lock striping and CAS operations for high-throughput thread-safe reads and writes.",
        ],
        timeSpentSeconds: 120,
      }),
    });
    assert.equal(subA.status, 200);

    const subB = await request(`/api/challenges/${challengeId}/submit`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userBToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        answers: ["Short answer", "Short answer"],
        timeSpentSeconds: 200,
      }),
    });
    const subBBody = await subB.json();
    assert.equal(subB.status, 200);
    assert.equal(subBBody.challenge.status, "completed");

    // Duplicate submission protection
    const dupB = await request(`/api/challenges/${challengeId}/submit`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userBToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ answers: ["Retry", "Retry"], timeSpentSeconds: 10 }),
    });
    assert.equal(dupB.status, 409);

    const boardRes = await request("/api/challenges/leaderboard", {
      headers: { authorization: `Bearer ${userAToken}` },
    });
    const boardBody = await boardRes.json();
    assert.equal(boardRes.status, 200);
    assert.ok(boardBody.leaderboard.length >= 2);
    assert.ok(typeof boardBody.rankingRules === "string");
  });

  it("Adaptive Engine supports 4 tiers (including expert) and persists adaptationReason & adaptiveHistory", async () => {
    const upToExpert = computeNextAdaptiveDifficulty(
      "advanced",
      "Distributed consensus via Raft separates leader election and log replication with quorum commits and term fencing.",
      ["consensus", "quorum"],
      { previousScore: 90 }
    );
    assert.equal(upToExpert, "expert");

    const downFromExpert = computeNextAdaptiveDifficulty("expert", "skip", ["consensus"], {
      previousScore: 20,
      previousVerdict: "incorrect",
    });
    assert.equal(downFromExpert, "advanced");

    const startRes = await request("/api/interviews/start", {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        domainId: "backend-engineering",
        mode: "adaptive",
        interviewType: "technical",
        experienceLevel: "advanced",
        difficulty: "advanced",
        questionCount: 3,
      }),
    });
    assert.equal(startRes.status, 201);
    const startBody = await startRes.json();
    const interviewId = startBody.interview.id;

    const ansRes = await request(`/api/interviews/${interviewId}/answer`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${userAToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        answer:
          "We prevent race conditions and concurrency bugs in distributed backend services using optimistic locking with version numbers, strict ACID database transactions, idempotency keys, distributed Redis locks, and atomic compare-and-swap operations with bounded exponential retry backoff.",
      }),
    });
    assert.equal(ansRes.status, 200);
    const ansBody = await ansRes.json();
    assert.equal(ansBody.currentDifficulty, "expert");
    assert.ok(typeof ansBody.adaptationReason === "string" && ansBody.adaptationReason.includes("expert"));
    assert.ok(Array.isArray(ansBody.adaptiveHistory) && ansBody.adaptiveHistory.length === 1);
  });

  it("AI Recruiter Simulator generates dynamic contextual follow-up questions using conversation history", async () => {
    let sawConversationContext = false;
    setProviderOverride(async ({ messages }) => {
      const text = messages.map((m) => m.content).join("\n");
      if (text.includes("Recent conversation")) {
        sawConversationContext = text.includes("microservices");
        return JSON.stringify({
          communicationScore: 88,
          clarityScore: 84,
          feedback: "Strong explanation of your Node.js experience.",
          improvedExample: "Add latency metrics to quantify impact.",
          nextQuestion: "You mentioned microservices—what graduation project prepared you for distributed systems?",
        });
      }
      return JSON.stringify({ question: "Tell me about your background." });
    });

    try {
      const startRes = await request("/api/recruiter/start", {
        method: "POST",
        headers: {
          authorization: `Bearer ${userAToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ candidateRole: "Backend Engineer", experienceTier: "experienced" }),
      });
      assert.equal(startRes.status, 201);
      const startBody = await startRes.json();
      const sid = startBody.session._id;

      const ansRes = await request(`/api/recruiter/${sid}/answer`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${userAToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          answer: "I have built Node.js microservices handling 10k requests per minute in production.",
        }),
      });
      assert.equal(ansRes.status, 200);
      const ansBody = await ansRes.json();
      assert.equal(sawConversationContext, true);
      assert.ok(ansBody.nextQuestion.includes("microservices"));
      assert.equal(ansBody.communicationScore, 88);
    } finally {
      setProviderOverride(null);
    }
  });
});

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const User = require("../src/models/User");
const Interview = require("../src/models/Interview");
const LessonProgress = require("../src/models/LessonProgress");
const RecruiterSession = require("../src/models/RecruiterSession");
const PeerChallenge = require("../src/models/PeerChallenge");
const AssistantConversation = require("../src/models/AssistantConversation");
const AdminAuditLog = require("../src/models/AdminAuditLog");
const Activity = require("../src/models/Activity");
const Diagnostic = require("../src/models/Diagnostic");
const { sendPasswordResetEmail } = require("../src/services/emailService");
const { validateConfig } = require("../src/config/env");

describe("Prompt 15 — Database Models, Integrity, Constraints & Integration Resilience", () => {
  let mongod;

  before(async () => {
    mongod = await MongoMemoryServer.create({
      binary: { version: "8.2.6" },
      instance: { dbName: "prompt15_db_integrity" },
    });
    await mongoose.connect(mongod.getUri("prompt15_db_integrity"));
    await Promise.all([
      User.init(),
      Interview.init(),
      LessonProgress.init(),
      RecruiterSession.init(),
      PeerChallenge.init(),
      AssistantConversation.init(),
      AdminAuditLog.init(),
      Activity.init(),
      Diagnostic.init(),
    ]);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("enforces required fields, enums, and unique indexes across Users, LessonProgress, PeerChallenge & AssistantConversation", async () => {
    const user = await User.create({
      name: "Integrity Tester",
      email: "integrity-user@example.com",
      password: "hashed-password-placeholder",
      role: "student",
    });
    assert.equal(user.role, "student");
    assert.equal(user.tokenVersion, 0);

    // Duplicate email rejected (E11000)
    await assert.rejects(
      () =>
        User.create({
          name: "Duplicate",
          email: "integrity-user@example.com",
          password: "hashed-password-placeholder",
        }),
      (err) => err && err.code === 11000
    );

    // Invalid role enum rejected (ValidationError)
    await assert.rejects(
      () =>
        User.create({
          name: "Bad Role",
          email: "bad-role@example.com",
          password: "hashed-password-placeholder",
          role: "superroot",
        }),
      (err) => err && err.name === "ValidationError"
    );

    // LessonProgress supports 7-level enum & compound unique index
    const lp = await LessonProgress.create({
      userId: user._id,
      languageId: "domain:python",
      lessonId: "python-abs-1",
      level: "absolute-beginner",
      status: "mastered",
      completed: true,
      mastered: true,
      attempts: 1,
      bestScore: 95,
      lastScore: 95,
    });
    assert.equal(lp.status, "mastered");

    await assert.rejects(
      () =>
        LessonProgress.create({
          userId: user._id,
          languageId: "domain:python",
          lessonId: "python-abs-1",
          level: "absolute-beginner",
        }),
      (err) => err && err.code === 11000
    );

    // AssistantConversation enforces unique userId
    await AssistantConversation.create({
      userId: user._id,
      messages: [{ role: "user", content: "Hello" }],
    });
    await assert.rejects(
      () => AssistantConversation.create({ userId: user._id, messages: [] }),
      (err) => err && err.code === 11000
    );

    // PeerChallenge enforces unique inviteCode
    await PeerChallenge.create({
      creatorId: user._id,
      title: "Backend Duel",
      domainId: "backend",
      difficulty: "intermediate",
      inviteCode: "DUEL99",
      questions: [{ id: 1, text: "Explain caching", topic: "Caching" }],
    });
    await assert.rejects(
      () =>
        PeerChallenge.create({
          creatorId: user._id,
          title: "Duplicate Code Duel",
          domainId: "backend",
          difficulty: "intermediate",
          inviteCode: "DUEL99",
          questions: [{ id: 1, text: "Explain caching", topic: "Caching" }],
        }),
      (err) => err && err.code === 11000
    );

    // AdminAuditLog, Activity, RecruiterSession, Diagnostic & Interview persist cleanly
    const [audit, act, rec, diag, interview] = await Promise.all([
      AdminAuditLog.create({
        actorId: user._id,
        action: "VERIFY_INTEGRITY",
        summary: "Verified database schema constraints and indexes",
        targetType: "system",
      }),
      Activity.create({
        userId: user._id,
        type: "lesson_complete",
        title: "Completed Python Level 1",
      }),
      RecruiterSession.create({
        userId: user._id,
        candidateRole: "Backend Engineer",
        interviewType: "technical",
      }),
      Diagnostic.create({
        userId: user._id,
        domain: "backend",
        score: 80,
      }),
      Interview.create({
        userId: user._id,
        domain: "backend",
        difficulty: "intermediate",
        questions: [{ id: 1, text: "Explain indexing", topic: "Databases" }],
      }),
    ]);

    assert.ok(audit._id && act._id && rec._id && diag._id && interview._id);
  });

  it("reports integration config flags safely without secrets and handles missing SMTP honestly", async () => {
    const check = validateConfig({ requireDatabase: false });
    assert.equal(typeof check.smtpConfigured, "boolean");
    assert.equal(typeof check.providers.gemini, "boolean");
    assert.equal(typeof check.providers.groq, "boolean");
    assert.equal(typeof check.providers.openrouter, "boolean");

    const origHost = process.env.SMTP_HOST;
    const origUser = process.env.SMTP_USER;
    const origPass = process.env.SMTP_PASSWORD;
    process.env.SMTP_HOST = "";
    process.env.SMTP_USER = "";
    process.env.SMTP_PASSWORD = "";

    try {
      const res = await sendPasswordResetEmail({
        to: "test-recipient@example.com",
        resetUrl: "http://localhost:3000/reset-password?token=abc",
      });
      assert.equal(res.sent, false);
    } finally {
      process.env.SMTP_HOST = origHost;
      process.env.SMTP_USER = origUser;
      process.env.SMTP_PASSWORD = origPass;
    }
  });
});

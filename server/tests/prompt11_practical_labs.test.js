const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const User = require("../src/models/User");
const LessonProgress = require("../src/models/LessonProgress");
const Activity = require("../src/models/Activity");
const {
  CORE_LABS,
  DOMAIN_LABS,
  PRACTICAL_LABS_CATALOG,
} = require("../src/config/practicalLabsCatalog");

describe("Prompt 11 — Complete 14-Section Practical Labs & Safe Validation", () => {
  let server;
  let baseUrl;
  let token;
  const userId = new mongoose.Types.ObjectId().toString();
  const progressStore = [];
  const originals = {};

  before(async () => {
    originals.userFindById = User.findById;
    originals.progressFind = LessonProgress.find;
    originals.progressUpdate = LessonProgress.findOneAndUpdate;
    originals.activityCreate = Activity.create;

    User.findById = (id) => ({
      select: async () =>
        id === userId
          ? { _id: userId, id: userId, name: "LabUser", email: "lab@example.com", role: "student", tokenVersion: 0 }
          : null,
    });

    LessonProgress.find = (q = {}) => ({
      lean: async () =>
        progressStore.filter((row) => {
          if (q.userId && String(row.userId) !== String(q.userId)) return false;
          if (q.languageId && row.languageId !== q.languageId) return false;
          return true;
        }),
    });

    LessonProgress.findOneAndUpdate = async (filter, update) => {
      const idx = progressStore.findIndex(
        (r) =>
          String(r.userId) === String(filter.userId) &&
          r.languageId === filter.languageId &&
          r.lessonId === filter.lessonId
      );
      const doc = {
        userId: filter.userId,
        languageId: filter.languageId,
        lessonId: filter.lessonId,
        ...(update.$set || {}),
      };
      if (idx >= 0) progressStore[idx] = doc;
      else progressStore.push(doc);
      return doc;
    };

    Activity.create = async () => ({});

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = "test-jwt-secret-for-prompt11-practical-labs-0123456";
    }
    token = jwt.sign(
      { id: userId, role: "student", tokenVersion: 0 },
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

  it("provides all 9 core lab types + 50 domain labs (59 total) with all 14 mandatory sections", () => {
    assert.equal(CORE_LABS.length, 9);
    assert.equal(DOMAIN_LABS.length, 50);
    assert.equal(PRACTICAL_LABS_CATALOG.length, 59);

    const expectedCoreTypes = [
      "programming",
      "web-development",
      "database-operations",
      "api-development",
      "debugging",
      "security",
      "ai-development",
      "data-analysis",
      "system-design",
    ];
    assert.deepEqual(
      CORE_LABS.map((l) => l.labType),
      expectedCoreTypes
    );

    for (const lab of PRACTICAL_LABS_CATALOG) {
      assert.ok(lab.title && lab.objective && lab.difficulty && lab.prerequisites);
      assert.ok(Array.isArray(lab.tools) && lab.tools.length >= 1);
      assert.ok(lab.setup && Array.isArray(lab.instructions) && lab.instructions.length >= 3);
      assert.ok(Array.isArray(lab.practicalTasks) && lab.practicalTasks.length >= 2);
      assert.ok(lab.expectedResult && lab.validation?.requiredConcepts?.length >= 2);
      assert.ok(Array.isArray(lab.commonMistakes) && lab.commonMistakes.length >= 2);
      assert.ok(Array.isArray(lab.troubleshooting) && lab.troubleshooting.length >= 2);
      assert.ok(lab.challengeTask && lab.finalAssessment?.question);
    }
  });

  it("validates submissions safely without server-side code execution and tracks retries to mastery", async () => {
    const listRes = await fetch(`${baseUrl}/api/learning-lab/labs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.count, 59);

    // Opening lab detail does NOT mark complete
    const detailRes = await fetch(`${baseUrl}/api/learning-lab/labs/security-edu-lab`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(detailRes.status, 200);
    const detailBody = await detailRes.json();
    assert.equal(detailBody.lab.completed, false);

    // Rejects short submission
    const tooShort = await fetch(`${baseUrl}/api/learning-lab/labs/security-edu-lab/validate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ submissionText: "short", finalAnswerIndex: 0 }),
    });
    assert.equal(tooShort.status, 400);

    // Attempt 1: dangerous string is treated as inert text (never executed), incomplete concepts -> attempted + hints
    const attempt1 = await fetch(`${baseUrl}/api/learning-lab/labs/security-edu-lab/validate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionText: "process.exit(1); console.log('should never execute on server');",
        finalAnswerIndex: 1,
      }),
    });
    assert.equal(attempt1.status, 200);
    const body1 = await attempt1.json();
    assert.equal(body1.passed, false);
    assert.equal(body1.status, "attempted");
    assert.equal(body1.attempts, 1);
    assert.ok(body1.hints.length >= 1);

    // Attempt 2: full solution + challenge + right final assessment -> mastered
    const attempt2 = await fetch(`${baseUrl}/api/learning-lab/labs/security-edu-lab/validate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionText:
          "Validate typeof email === 'string', whitelist profile fields without role, and return 403 for non-admin users.",
        challengeAttempt:
          "Increment tokenVersion on logout and password change so stolen Bearer JWTs return 401.",
        finalAnswerIndex: 0,
      }),
    });
    assert.equal(attempt2.status, 200);
    const body2 = await attempt2.json();
    assert.equal(body2.passed, true);
    assert.equal(body2.status, "mastered");
    assert.equal(body2.attempts, 2);
    assert.equal(body2.score, 100);
  });
});

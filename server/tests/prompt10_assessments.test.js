const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const User = require("../src/models/User");
const LessonProgress = require("../src/models/LessonProgress");
const Activity = require("../src/models/Activity");
const { LANGUAGE_CATALOG } = require("../src/config/languageCatalog");
const { DOMAIN_CURRICULA } = require("../src/config/domainCurriculum");

describe("Prompt 10 — Practical Examples, Exercises, Assessments & Mastery Tracking", () => {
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
          ? { _id: userId, id: userId, name: "Assessee", email: "assessee@example.com", role: "student", tokenVersion: 0 }
          : null,
    });

    LessonProgress.find = (q = {}) => ({
      lean: async () =>
        progressStore.filter((row) => {
          if (q.userId && String(row.userId) !== String(q.userId)) return false;
          if (q.languageId instanceof RegExp || (q.languageId && q.languageId.$regex)) {
            const rx = q.languageId.$regex || q.languageId;
            return rx.test(row.languageId);
          }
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
      process.env.JWT_SECRET = "test-jwt-secret-for-prompt10-assessment-tests-012345";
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

  it("provides 5 distinct example tiers and open-ended rubrics across all 476 lessons/modules", () => {
    const expectedLevels = ["basic", "intermediate", "advanced", "real-world", "edge-case"];

    for (const lang of LANGUAGE_CATALOG) {
      for (const lesson of lang.lessons) {
        assert.deepEqual(
          lesson.practicalExamples.map((e) => e.level),
          expectedLevels
        );
        assert.ok(lesson.practiceProblems.length >= 3);
        assert.ok(lesson.shortAnswerQuestion?.prompt);
        assert.ok(lesson.shortAnswerQuestion?.expectedConcepts.length >= 2);
      }
    }

    for (const domain of DOMAIN_CURRICULA) {
      for (const mod of domain.modules) {
        assert.deepEqual(
          mod.practicalExamples.map((e) => e.level),
          expectedLevels
        );
        assert.ok(mod.exercises.length >= 3);
        assert.ok(mod.shortAnswerQuestion?.prompt);
        assert.ok(mod.shortAnswerQuestion?.expectedConcepts.length >= 2);
      }
    }
  });

  it("rejects invalid assessment submissions cleanly", async () => {
    const badShort = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "language",
        trackId: "javascript",
        itemId: "js-abs-1",
        mcqAnswers: [1, 0],
        shortAnswer: "too short",
      }),
    });
    assert.equal(badShort.status, 400);

    const badOption = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "language",
        trackId: "javascript",
        itemId: "js-abs-1",
        mcqAnswers: [99, 0],
        shortAnswer: "A valid length answer explaining JavaScript syntax and verification.",
      }),
    });
    assert.equal(badOption.status, 400);

    const notFound = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "domain",
        trackId: "nonexistent-domain",
        itemId: "x-1",
        mcqAnswers: [0, 0],
        shortAnswer: "A valid length answer explaining concepts and verification.",
      }),
    });
    assert.equal(notFound.status, 404);
  });

  it("tracks attempted vs completed vs mastered separately with rubric feedback", async () => {
    const jsLesson = LANGUAGE_CATALOG.find((l) => l.id === "javascript").lessons[0];
    const wrongMcq = jsLesson.knowledgeChecks.map((q) => (q.answerIndex + 1) % q.options.length);

    // 1. Weak attempt -> status = attempted, completed = false, mastered = false
    const attemptRes = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "language",
        trackId: "javascript",
        itemId: jsLesson.id,
        mcqAnswers: wrongMcq,
        shortAnswer: "I think it just prints things out.",
      }),
    });
    assert.equal(attemptRes.status, 200);
    const attemptBody = await attemptRes.json();
    assert.equal(attemptBody.status, "attempted");
    assert.equal(attemptBody.completed, false);
    assert.equal(attemptBody.mastered, false);
    assert.equal(attemptBody.attempts, 1);
    assert.ok(attemptBody.shortAnswerResult.missingConcepts.length >= 1);
    assert.ok(attemptBody.recommendedRevision.length >= 1);

    // 2. Strong mastery submission -> status = mastered, completed = true, mastered = true
    const rightMcq = jsLesson.knowledgeChecks.map((q) => q.answerIndex);
    const masterRes = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "language",
        trackId: "javascript",
        itemId: jsLesson.id,
        mcqAnswers: rightMcq,
        shortAnswer: jsLesson.shortAnswerQuestion.sampleAnswer,
      }),
    });
    assert.equal(masterRes.status, 200);
    const masterBody = await masterRes.json();
    assert.equal(masterBody.status, "mastered");
    assert.equal(masterBody.completed, true);
    assert.equal(masterBody.mastered, true);
    assert.equal(masterBody.attempts, 2);
    assert.ok(masterBody.overallScore >= 90);

    // 3. Domain curriculum assessment also tracks mastery independently
    const pyMod = DOMAIN_CURRICULA.find((d) => d.domainId === "python").modules[0];
    const domRes = await fetch(`${baseUrl}/api/learning-lab/assess`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        trackType: "domain",
        trackId: "python",
        itemId: pyMod.id,
        mcqAnswers: pyMod.knowledgeChecks.map((q) => q.answerIndex),
        shortAnswer: pyMod.shortAnswerQuestion.sampleAnswer,
      }),
    });
    assert.equal(domRes.status, 200);
    const domBody = await domRes.json();
    assert.equal(domBody.status, "mastered");

    // 4. Summary endpoints reflect attemptedCount, completedCount, masteredCount accurately
    const langsSummary = await (
      await fetch(`${baseUrl}/api/learning-lab/languages`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    ).json();
    const jsSummary = langsSummary.languages.find((l) => l.id === "javascript");
    assert.equal(jsSummary.attemptedCount, 1);
    assert.equal(jsSummary.completedCount, 1);
    assert.equal(jsSummary.masteredCount, 1);
  });
});

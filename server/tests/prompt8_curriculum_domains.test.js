const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const User = require("../src/models/User");
const LessonProgress = require("../src/models/LessonProgress");
const Activity = require("../src/models/Activity");
const { CURRICULUM_LEVELS, LANGUAGE_CATALOG } = require("../src/config/languageCatalog");
const { DOMAIN_CURRICULA } = require("../src/config/domainCurriculum");

const EXPECTED_LEVELS = [
  "absolute-beginner",
  "beginner",
  "elementary",
  "intermediate",
  "upper-intermediate",
  "advanced",
  "expert",
];

describe("Prompt 8 — Complete Learning Domains & 7-Level Curriculum", () => {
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
          ? { _id: userId, id: userId, name: "Learner", email: "learner@example.com", role: "student", tokenVersion: 0 }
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
      process.env.JWT_SECRET = "test-jwt-secret-for-prompt8-curriculum-tests-0123456789";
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

  it("provides 18 languages × 7 ordered levels = 126 real lessons without generic placeholders", () => {
    assert.equal(CURRICULUM_LEVELS.length, 7);
    assert.equal(LANGUAGE_CATALOG.length, 18);

    let totalLessons = 0;
    const seenIds = new Set();

    for (const lang of LANGUAGE_CATALOG) {
      assert.equal(lang.lessons.length, 7, `${lang.id} should have 7 lessons`);
      const levels = lang.lessons.map((l) => l.level);
      assert.deepEqual(levels, EXPECTED_LEVELS, `${lang.id} should follow 7-level order`);

      for (const lesson of lang.lessons) {
        totalLessons += 1;
        assert.ok(!seenIds.has(lesson.id), `Duplicate lesson id ${lesson.id}`);
        seenIds.add(lesson.id);
        assert.ok(lesson.title && lesson.concept && lesson.codeExample && lesson.solution);
        assert.ok(!lesson.codeExample.includes("starter example"), `${lang.id} has generic starter placeholder`);
        assert.ok(Array.isArray(lesson.quiz?.options) && lesson.quiz.options.length >= 3);
        assert.ok(lesson.quiz.answerIndex >= 0 && lesson.quiz.answerIndex < lesson.quiz.options.length);
      }
    }

    assert.equal(totalLessons, 126);
  });

  it("provides 50 career domains × 7 ordered levels = 350 adapted modules with prerequisites", () => {
    assert.equal(DOMAIN_CURRICULA.length, 50);

    let totalModules = 0;
    const seenModuleIds = new Set();

    for (const domain of DOMAIN_CURRICULA) {
      assert.equal(domain.modules.length, 7, `${domain.domainId} should have 7 modules`);
      assert.deepEqual(
        domain.modules.map((m) => m.level),
        EXPECTED_LEVELS,
        `${domain.domainId} should follow 7-level progression`
      );
      domain.modules.forEach((mod, idx) => {
        totalModules += 1;
        assert.ok(!seenModuleIds.has(mod.id), `Duplicate module id ${mod.id}`);
        seenModuleIds.add(mod.id);
        assert.ok(mod.terminology.length >= 1);
        assert.ok(mod.workedExample && mod.exercisePrompt && mod.nextRecommendedAction);
        if (idx === 0) {
          assert.equal(mod.prevModuleId, null);
        } else {
          assert.equal(mod.prevModuleId, domain.modules[idx - 1].id);
        }
      });
    }

    assert.equal(totalModules, 350);

    const py = DOMAIN_CURRICULA.find((d) => d.domainId === "python");
    const ui = DOMAIN_CURRICULA.find((d) => d.domainId === "ui-ux-design");
    assert.notEqual(py.modules[4].quiz.question, ui.modules[4].quiz.question);
  });

  it("enforces assessment-gated completion on domain curricula & language lessons (never on open)", async () => {
    const domListRes = await fetch(`${baseUrl}/api/learning-lab/domains`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(domListRes.status, 200);
    const domListBody = await domListRes.json();
    assert.equal(domListBody.count, 50);
    assert.equal(domListBody.totalModules, 350);

    // Opening a domain curriculum does NOT mark any module complete
    const pyDetailRes = await fetch(`${baseUrl}/api/learning-lab/domains/python`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(pyDetailRes.status, 200);
    const pyDetail = await pyDetailRes.json();
    assert.equal(pyDetail.curriculum.completedCount, 0);
    assert.equal(pyDetail.curriculum.modules.length, 7);

    const firstMod = pyDetail.curriculum.modules[0];

    // Missing quiz answer is rejected
    const missingQuiz = await fetch(`${baseUrl}/api/learning-lab/domains/progress`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ domainId: "python", moduleId: firstMod.id }),
    });
    assert.equal(missingQuiz.status, 400);

    // Wrong quiz answer is rejected
    const wrongIdx = (firstMod.quiz.answerIndex + 1) % firstMod.quiz.options.length;
    const wrongQuiz = await fetch(`${baseUrl}/api/learning-lab/domains/progress`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "python",
        moduleId: firstMod.id,
        quizAnswerIndex: wrongIdx,
      }),
    });
    assert.equal(wrongQuiz.status, 400);

    // Correct quiz answer succeeds and persists completion
    const passQuiz = await fetch(`${baseUrl}/api/learning-lab/domains/progress`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "python",
        moduleId: firstMod.id,
        quizAnswerIndex: firstMod.quiz.answerIndex,
      }),
    });
    assert.equal(passQuiz.status, 200);

    const pyAfterRes = await fetch(`${baseUrl}/api/learning-lab/domains/python`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const pyAfter = await pyAfterRes.json();
    assert.equal(pyAfter.curriculum.completedCount, 1);
    assert.equal(pyAfter.curriculum.modules[0].completed, true);

    // Language lesson with requireAssessment=true rejects wrong answer and accepts right answer
    const langFail = await fetch(`${baseUrl}/api/learning-lab/progress`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        languageId: "rust",
        lessonId: "rust-abs-1",
        quizAnswerIndex: 0,
        requireAssessment: true,
      }),
    });
    assert.equal(langFail.status, 400);

    const langPass = await fetch(`${baseUrl}/api/learning-lab/progress`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        languageId: "rust",
        lessonId: "rust-abs-1",
        quizAnswerIndex: 1,
        requireAssessment: true,
      }),
    });
    assert.equal(langPass.status, 200);
  });
});

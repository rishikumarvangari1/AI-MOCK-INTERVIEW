const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-at-least-32-chars-long";

const Activity = require("../src/models/Activity");
const Interview = require("../src/models/Interview");
const LessonProgress = require("../src/models/LessonProgress");
const Bookmark = require("../src/models/Bookmark");
const CompanyPrepPlan = require("../src/models/CompanyPrepPlan");
const SystemDesignAttempt = require("../src/models/SystemDesignAttempt");
const StudyPlanTask = require("../src/models/StudyPlanTask");
const Achievement = require("../src/models/Achievement");
const Feedback = require("../src/models/Feedback");
const Resume = require("../src/models/resume");
const Flashcard = require("../src/models/Flashcard");
const { computeSm2, parsePublicGitHubRepo } = require("../src/controllers/workspaceFeaturesController");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const { computeTfIdfCosine, computeResumeRoleFit } = require("../src/services/resumeScoringService");

describe("Master V2 Features — Activity Audit, 50 Domains, Preview, TF-IDF & Learning Lab", () => {
  let request;
  let token1;
  let token2;
  const user1Id = "507f1f77bcf86cd799439021";
  const user2Id = "507f1f77bcf86cd799439022";
  const originals = {};
  const activityStore = [
    { _id: "a1", userId: user1Id, type: "auth_register", title: "Account registered", createdAt: new Date() },
    { _id: "a2", userId: user2Id, type: "auth_register", title: "Account registered", createdAt: new Date() },
  ];
  const progressStore = [];
  const bookmarkStore = [];
  const companyPrepStore = [];
  const systemDesignStore = [];
  const studyPlanStore = [];
  const achievementStore = [];
  const feedbackStore = [];
  const flashcardStore = [];

  function makeChain(fn) {
    const c = {
      select() { return c; },
      sort() { return c; },
      skip() { return c; },
      limit() { return c; },
      lean() { return fn(); },
      then(res, rej) {
        Promise.resolve().then(fn).then(res, rej);
      },
    };
    return c;
  }

  before(() => {
    const app = createApp({ rateLimits: { generalMax: 500, authMax: 100 } });
    request = createTestClient(app);
    token1 = jwt.sign({ id: user1Id, role: "student" }, process.env.JWT_SECRET, { expiresIn: "1h" });
    token2 = jwt.sign({ id: user2Id, role: "student" }, process.env.JWT_SECRET, { expiresIn: "1h" });

    originals.activityFind = Activity.find;
    originals.activityCount = Activity.countDocuments;
    originals.interviewFind = Interview.find;
    originals.progressFind = LessonProgress.find;
    originals.progressUpdate = LessonProgress.findOneAndUpdate;

    Activity.find = (q) => makeChain(() => activityStore.filter((a) => String(a.userId) === String(q.userId)));
    Activity.countDocuments = async (q) => activityStore.filter((a) => String(a.userId) === String(q.userId)).length;
    Interview.find = () => makeChain(() => []);
    LessonProgress.find = (q) => makeChain(() => progressStore.filter((p) => String(p.userId) === String(q.userId)));
    LessonProgress.findOneAndUpdate = async (q, update) => {
      const entry = { ...q, ...(update.$set || {}), _id: "lp1" };
      progressStore.push(entry);
      return entry;
    };

    originals.bmFind = Bookmark.find;
    originals.bmUpdate = Bookmark.findOneAndUpdate;
    originals.bmDelete = Bookmark.findOneAndDelete;
    Bookmark.find = (q) => makeChain(() => bookmarkStore.filter((b) => String(b.userId) === String(q.userId)));
    Bookmark.findOneAndUpdate = async (q, update) => {
      const item = { _id: "507f1f77bcf86cd799439031", ...q, ...(update.$set || {}) };
      bookmarkStore.push(item);
      return item;
    };
    Bookmark.findOneAndDelete = async (q) => {
      const idx = bookmarkStore.findIndex((b) => String(b._id) === String(q._id) && String(b.userId) === String(q.userId));
      if (idx === -1) return null;
      return bookmarkStore.splice(idx, 1)[0];
    };

    originals.cpFind = CompanyPrepPlan.find;
    originals.cpCreate = CompanyPrepPlan.create;
    CompanyPrepPlan.find = (q) => makeChain(() => companyPrepStore.filter((p) => String(p.userId) === String(q.userId)));
    CompanyPrepPlan.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439032", ...doc };
      companyPrepStore.push(item);
      return item;
    };

    originals.sdFind = SystemDesignAttempt.find;
    originals.sdCreate = SystemDesignAttempt.create;
    SystemDesignAttempt.find = (q) => makeChain(() => systemDesignStore.filter((s) => String(s.userId) === String(q.userId)));
    SystemDesignAttempt.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439033", ...doc };
      systemDesignStore.push(item);
      return item;
    };

    originals.spFind = StudyPlanTask.find;
    originals.spCreate = StudyPlanTask.create;
    originals.spUpdate = StudyPlanTask.findOneAndUpdate;
    originals.spDelete = StudyPlanTask.findOneAndDelete;
    StudyPlanTask.find = (q) => makeChain(() => studyPlanStore.filter((t) => String(t.userId) === String(q.userId)));
    StudyPlanTask.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439034", ...doc };
      studyPlanStore.push(item);
      return item;
    };
    StudyPlanTask.findOneAndUpdate = async (q, update) => {
      const item = studyPlanStore.find((t) => String(t._id) === String(q._id) && String(t.userId) === String(q.userId));
      if (!item) return null;
      Object.assign(item, update.$set || {});
      return item;
    };
    StudyPlanTask.findOneAndDelete = async (q) => {
      const idx = studyPlanStore.findIndex((t) => String(t._id) === String(q._id) && String(t.userId) === String(q.userId));
      if (idx === -1) return null;
      return studyPlanStore.splice(idx, 1)[0];
    };

    originals.achFind = Achievement.find;
    originals.achUpdate = Achievement.findOneAndUpdate;
    originals.resCount = Resume.countDocuments;
    originals.lpCount = LessonProgress.countDocuments;
    originals.fbCreate = Feedback.create;

    Achievement.find = (q) => makeChain(() => achievementStore.filter((a) => String(a.userId) === String(q.userId)));
    Achievement.findOneAndUpdate = async (q, update) => {
      let existing = achievementStore.find((a) => String(a.userId) === String(q.userId) && a.badgeId === q.badgeId);
      if (!existing) {
        existing = { _id: `ach-${q.badgeId}`, ...(update.$setOnInsert || {}) };
        achievementStore.push(existing);
      }
      return existing;
    };
    Resume.countDocuments = async () => 1;
    LessonProgress.countDocuments = async () => 1;
    Feedback.create = async (doc) => {
      const item = { _id: "fb1", ...doc };
      feedbackStore.push(item);
      return item;
    };

    originals.fcFind = Flashcard.find;
    originals.fcCreate = Flashcard.create;
    originals.fcFindOne = Flashcard.findOne;
    originals.fcUpdate = Flashcard.findOneAndUpdate;
    originals.fcDelete = Flashcard.findOneAndDelete;

    Flashcard.find = (q) => makeChain(() => flashcardStore.filter((c) => String(c.userId) === String(q.userId)));
    Flashcard.create = async (doc) => {
      const card = { _id: "507f1f77bcf86cd799439041", easeFactor: 2.5, intervalDays: 0, repetitions: 0, ...doc };
      flashcardStore.push(card);
      return card;
    };
    Flashcard.findOne = async (q) => flashcardStore.find((c) => String(c._id) === String(q._id) && String(c.userId) === String(q.userId)) || null;
    Flashcard.findOneAndUpdate = async (q, update) => {
      const card = flashcardStore.find((c) => String(c._id) === String(q._id) && String(c.userId) === String(q.userId));
      if (!card) return null;
      Object.assign(card, update.$set || {});
      return card;
    };
    Flashcard.findOneAndDelete = async (q) => {
      const idx = flashcardStore.findIndex((c) => String(c._id) === String(q._id) && String(c.userId) === String(q.userId));
      if (idx === -1) return null;
      return flashcardStore.splice(idx, 1)[0];
    };
  });

  after(() => {
    Activity.find = originals.activityFind;
    Activity.countDocuments = originals.activityCount;
    Interview.find = originals.interviewFind;
    LessonProgress.find = originals.progressFind;
    LessonProgress.findOneAndUpdate = originals.progressUpdate;
    Bookmark.find = originals.bmFind;
    Bookmark.findOneAndUpdate = originals.bmUpdate;
    Bookmark.findOneAndDelete = originals.bmDelete;
    CompanyPrepPlan.find = originals.cpFind;
    CompanyPrepPlan.create = originals.cpCreate;
    SystemDesignAttempt.find = originals.sdFind;
    SystemDesignAttempt.create = originals.sdCreate;
    StudyPlanTask.find = originals.spFind;
    StudyPlanTask.create = originals.spCreate;
    StudyPlanTask.findOneAndUpdate = originals.spUpdate;
    StudyPlanTask.findOneAndDelete = originals.spDelete;
    Achievement.find = originals.achFind;
    Achievement.findOneAndUpdate = originals.achUpdate;
    Resume.countDocuments = originals.resCount;
    LessonProgress.countDocuments = originals.lpCount;
    Feedback.create = originals.fbCreate;
    Flashcard.find = originals.fcFind;
    Flashcard.create = originals.fcCreate;
    Flashcard.findOne = originals.fcFindOne;
    Flashcard.findOneAndUpdate = originals.fcUpdate;
    Flashcard.findOneAndDelete = originals.fcDelete;
  });

  it("computes deterministic TF-IDF cosine similarity and resume-to-role fit with synonyms", () => {
    const simHigh = computeTfIdfCosine(
      "Experienced JS, TS, Node, Mongo and React developer building REST APIs",
      "Full Stack Developer JavaScript TypeScript Node.js MongoDB React REST API"
    );
    const simLow = computeTfIdfCosine(
      "Pastry chef specializing in sourdough and French desserts",
      "Full Stack Developer JavaScript TypeScript Node.js MongoDB React REST API"
    );
    assert.ok(simHigh > simLow, `Expected ${simHigh} > ${simLow}`);

    const fit = computeResumeRoleFit({
      resumeText: "Built JS, TS, and Node services with MongoDB",
      detectedSkills: ["JavaScript", "TypeScript", "MongoDB"],
      targetRole: "fullstack",
      structureScore: 80,
    });
    assert.ok(fit.suitabilityScore > 0 && fit.suitabilityScore <= 100);
    assert.ok(fit.matchedSkills.includes("javascript"));
    assert.ok(Array.isArray(fit.categoryDistribution) && fit.categoryDistribution.length >= 4);
  });

  it("enforces user isolation on /api/profile/activity and returns retention note", async () => {
    const act1 = await request("/api/profile/activity", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert.equal(act1.status, 200);
    const act1Body = await act1.json();
    assert.equal(act1Body.items.length, 1);
    assert.ok(act1Body.retentionNote.includes("append-only"));

    const act2 = await request("/api/profile/activity", {
      headers: { Authorization: `Bearer ${token2}` },
    });
    assert.equal(act2.status, 200);
    const act2Body = await act2.json();
    assert.equal(act2Body.items.length, 1);
  });

  it("previews up to 20 interview questions with rubric and without referenceAnswer", async () => {
    const prevRes = await request("/api/interviews/preview", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ domain: "typescript", experienceLevel: "intermediate", questionCount: 12 }),
    });
    assert.equal(prevRes.status, 200);
    const body = await prevRes.json();
    assert.equal(body.domainId, "typescript");
    assert.ok(body.questions.length >= 1);
    assert.ok(body.rubric.semanticUnderstanding);
    assert.equal(body.questions[0].referenceAnswer, undefined);
  });

  it("serves 18 languages, persists lesson progress, and evaluates Excel formulas", async () => {
    const langs = await request("/api/learning-lab/languages", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert.equal(langs.status, 200);
    const langsBody = await langs.json();
    assert.equal(langsBody.count, 18);

    const prog = await request("/api/learning-lab/progress", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ languageId: "javascript", lessonId: "js-beg-1" }),
    });
    assert.equal(prog.status, 200);

    const excel = await request("/api/learning-lab/excel/check", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ formula: "=SUM(A1:A3)" }),
    });
    assert.equal(excel.status, 200);
    const excelBody = await excel.json();
    assert.equal(excelBody.passed, true);
    assert.equal(excelBody.result, 60);
  });

  it("supports bookmarks, company prep, system design, study planner, and truthful job search", async () => {
    const bm = await request("/api/workspace/bookmarks", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "question", refId: "q1", title: "Explain closures" }),
    });
    assert.equal(bm.status, 201);
    const bmList2 = await request("/api/workspace/bookmarks", {
      headers: { Authorization: `Bearer ${token2}` },
    });
    assert.equal((await bmList2.json()).items.length, 0);

    const cp = await request("/api/workspace/company-prep", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ company: "Acme", targetRole: "Backend Engineer" }),
    });
    assert.equal(cp.status, 201);

    const sd = await request("/api/workspace/system-design", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        promptId: "url-shortener",
        requirements: "100M daily reads, low latency redirects",
        architecture: "API Gateway -> Shortener Service -> Redis Cache + Sharded DB",
        dataModelAndApi: "POST /shorten, GET /:code",
        scalingAndTradeoffs: "Consistent hashing and read replicas",
      }),
    });
    assert.equal(sd.status, 201);

    const sp = await request("/api/workspace/study-plan", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Practice 5 SQL questions", scheduledDate: "2026-12-10" }),
    });
    assert.equal(sp.status, 201);

    const jobSearch = await request("/api/jobs/search?q=engineer", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert.equal(jobSearch.status, 200);
    const jobBody = await jobSearch.json();
    assert.equal(jobBody.configured, false);
    assert.deepEqual(jobBody.listings, []);

    const ach1 = await request("/api/workspace/achievements", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    assert.equal(ach1.status, 200);
    const achBody1 = await ach1.json();
    const ach2 = await request("/api/workspace/achievements", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    const achBody2 = await ach2.json();
    assert.equal(achBody1.totalPoints, achBody2.totalPoints);
    assert.ok(achBody1.totalPoints >= 150);

    const fb = await request("/api/workspace/feedback", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ category: "feature", message: "Love the new learning lab!" }),
    });
    assert.equal(fb.status, 201);
  });

  it("supports /api/version, SM-2 flashcards, and SSRF-safe GitHub URL validation", async () => {
    const ver = await request("/api/version");
    assert.equal(ver.status, 200);
    const verBody = await ver.json();
    assert.equal(verBody.success, true);
    assert.equal(verBody.version, "2.0.0");

    const sm1 = computeSm2({ easeFactor: 2.5, intervalDays: 0, repetitions: 0 }, 4);
    assert.equal(sm1.intervalDays, 1);
    assert.equal(sm1.repetitions, 1);
    const sm2 = computeSm2(sm1, 4);
    assert.equal(sm2.intervalDays, 6);

    const fc = await request("/api/workspace/flashcards", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ deck: "JS", front: "What is closure?", back: "Function + lexical scope" }),
    });
    assert.equal(fc.status, 201);
    const fcBody = await fc.json();
    const rev = await request(`/api/workspace/flashcards/${fcBody.card._id}/review`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ rating: "good" }),
    });
    assert.equal(rev.status, 200);

    assert.equal(parsePublicGitHubRepo("http://127.0.0.1:5000/foo/bar"), null);
    assert.equal(parsePublicGitHubRepo("https://evil.com/owner/repo"), null);
    assert.deepEqual(parsePublicGitHubRepo("https://github.com/vercel/next.js"), { owner: "vercel", repo: "next.js" });

    const badGh = await request("/api/workspace/github-review", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ repoUrl: "http://169.254.169.254/latest/meta-data" }),
    });
    assert.equal(badGh.status, 400);
  });
});

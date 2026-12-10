const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-at-least-32-chars-long";

const StarStory = require("../src/models/StarStory");
const MistakeItem = require("../src/models/MistakeItem");
const Interview = require("../src/models/Interview");
const ContentFeedback = require("../src/models/ContentFeedback");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const {
  hasWholeToken,
  matchResumeToJd,
  computeTopicMastery,
  computeOfferComparison,
  checkStarStory,
} = require("../src/services/partEService");

describe("Part E Features — JD Boundary Match, STAR, Offer Calc, Mastery, Mistakes & Flags", () => {
  let request;
  let token;
  const userId = "507f1f77bcf86cd799439051";
  const originals = {};
  const storyStore = [];
  const mistakeStore = [];
  const feedbackStore = [];

  function makeChain(fn) {
    const c = {
      select() { return c; },
      sort() { return c; },
      limit() { return c; },
      lean() { return fn(); },
      then(res, rej) { Promise.resolve().then(fn).then(res, rej); },
    };
    return c;
  }

  before(() => {
    const app = createApp({ rateLimits: { generalMax: 500, authMax: 100 } });
    request = createTestClient(app);
    token = jwt.sign({ id: userId, role: "student" }, process.env.JWT_SECRET, { expiresIn: "1h" });

    originals.storyFind = StarStory.find;
    originals.storyCreate = StarStory.create;
    originals.mistakeFind = MistakeItem.find;
    originals.mistakeCreate = MistakeItem.create;
    originals.mistakeFindOne = MistakeItem.findOne;
    originals.interviewFind = Interview.find;
    originals.fbCreate = ContentFeedback.create;

    StarStory.find = (q) => makeChain(() => storyStore.filter((s) => String(s.userId) === String(q.userId)));
    StarStory.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439061", ...doc };
      storyStore.push(item);
      return item;
    };
    MistakeItem.find = (q) => makeChain(() => mistakeStore.filter((m) => String(m.userId) === String(q.userId)));
    MistakeItem.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439062", goodDaysCount: 0, lastGoodDate: "", graduated: false, ...doc, async save() { return this; } };
      mistakeStore.push(item);
      return item;
    };
    MistakeItem.findOne = async (q) => mistakeStore.find((m) => String(m._id) === String(q._id) && String(m.userId) === String(q.userId)) || null;
    Interview.find = () => makeChain(() => [{ domain: "TypeScript", score: 82, createdAt: new Date() }]);
    ContentFeedback.create = async (doc) => {
      const item = { _id: "cf1", ...doc };
      feedbackStore.push(item);
      return item;
    };
  });

  after(() => {
    StarStory.find = originals.storyFind;
    StarStory.create = originals.storyCreate;
    MistakeItem.find = originals.mistakeFind;
    MistakeItem.create = originals.mistakeCreate;
    MistakeItem.findOne = originals.mistakeFindOne;
    Interview.find = originals.interviewFind;
    ContentFeedback.create = originals.fbCreate;
  });

  it("enforces whole-token boundaries so C!=Cat, R!=Report, Go!=Google", () => {
    assert.equal(hasWholeToken("I own a Cat and write a Report for Google", "c"), false);
    assert.equal(hasWholeToken("I own a Cat and write a Report for Google", "r"), false);
    assert.equal(hasWholeToken("I own a Cat and write a Report for Google", "go"), false);
    assert.equal(hasWholeToken("Built backend services in Go and C", "go"), true);
    assert.equal(hasWholeToken("Built backend services in Go and C", "c"), true);

    const match = matchResumeToJd({
      resumeText: "Built React and TypeScript dashboards with SQL.",
      detectedSkills: ["React", "TypeScript", "SQL"],
      jdText: "Looking for React, TypeScript, SQL, and Docker experience.",
    });
    assert.ok(match.matched.includes("react"));
    assert.ok(match.missing.includes("docker"));
  });

  it("computes EWMA topic mastery, offer comparison, and STAR checklist", () => {
    const mastery = computeTopicMastery([
      { domain: "SQL", score: 60, createdAt: new Date(Date.now() - 86400000) },
      { domain: "SQL", score: 90, createdAt: new Date() },
    ]);
    assert.equal(mastery[0].topic, "SQL");
    assert.equal(mastery[0].rawMastery, 69);
    assert.equal(mastery[0].band, "Improving");

    const offers = computeOfferComparison([
      { company: "A", fixedPay: 100000, variablePay: 0, joiningBonus: 0, benefitsRating: 8, growthRating: 8 },
      { company: "B", fixedPay: 50000, variablePay: 0, joiningBonus: 0, benefitsRating: 5, growthRating: 5 },
    ]);
    assert.ok(offers[0].weightedScore > offers[1].weightedScore);

    const check = checkStarStory({
      situation: "Production API latency spiked during peak traffic.",
      task: "Reduce p95 response time under 200ms.",
      action: "I profiled slow queries and added a compound index.",
      result: "Latency dropped by 45%.",
    });
    assert.equal(check.usesFirstPerson, true);
    assert.equal(check.hasMeasurableResult, true);
  });

  it("exposes featureFlags on /api/health and handles Part E endpoints", async () => {
    const health = await request("/api/health");
    const hBody = await health.json();
    assert.equal(typeof hBody.featureFlags.jobs, "boolean");

    const storyRes = await request("/api/part-e/stories", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title: "API Optimization", action: "I added caching", result: "Reduced latency 40%" }),
    });
    assert.equal(storyRes.status, 201);

    const mistakeRes = await request("/api/part-e/mistakes", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "SQL", question: "Explain window functions" }),
    });
    assert.equal(mistakeRes.status, 201);
    const mBody = await mistakeRes.json();

    const prac = await request(`/api/part-e/mistakes/${mBody.item._id}/practice`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(prac.status, 200);
    assert.equal((await prac.json()).item.goodDaysCount, 1);

    const fb = await request("/api/part-e/feedback", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ entityType: "question", entityId: "q1", vote: "up" }),
    });
    assert.equal(fb.status, 201);
  });
});

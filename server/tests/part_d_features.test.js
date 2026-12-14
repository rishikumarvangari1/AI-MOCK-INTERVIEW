const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-at-least-32-chars-long";

const Note = require("../src/models/Note");
const PublicProfile = require("../src/models/PublicProfile");
const LessonProgress = require("../src/models/LessonProgress");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const {
  suggestLevelFromScore,
  analyzeVoiceMetrics,
  stripUnsafeHtml,
} = require("../src/controllers/partDController");

describe("Part D Features — Onboarding, Diagnostic, Coach, Voice, Cover Letter, Public Profile & Notes", () => {
  let request;
  let token1;
  let token2;
  const u1 = "507f1f77bcf86cd799439071";
  const u2 = "507f1f77bcf86cd799439072";
  const originals = {};
  const noteStore = [];
  const pubStore = [];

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
    token1 = jwt.sign({ id: u1, role: "student" }, process.env.JWT_SECRET, { expiresIn: "1h" });
    token2 = jwt.sign({ id: u2, role: "student" }, process.env.JWT_SECRET, { expiresIn: "1h" });

    originals.noteFind = Note.find;
    originals.noteCreate = Note.create;
    originals.noteDelete = Note.findOneAndDelete;
    originals.pubFindOne = PublicProfile.findOne;
    originals.pubCreate = PublicProfile.create;
    originals.pubUpdate = PublicProfile.findOneAndUpdate;
    originals.lpCount = LessonProgress.countDocuments;

    Note.find = (q) => makeChain(() => noteStore.filter((n) => String(n.userId) === String(q.userId)));
    Note.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439081", ...doc };
      noteStore.push(item);
      return item;
    };
    Note.findOneAndDelete = async (q) => {
      const idx = noteStore.findIndex((n) => String(n._id) === String(q._id) && String(n.userId) === String(q.userId));
      if (idx === -1) return null;
      return noteStore.splice(idx, 1)[0];
    };

    PublicProfile.findOne = (q) =>
      makeChain(() => {
        if (q.slug) return pubStore.find((p) => p.slug === q.slug && p.enabled === q.enabled) || null;
        return pubStore.find((p) => String(p.userId) === String(q.userId)) || null;
      });
    PublicProfile.create = async (doc) => {
      const item = { _id: "507f1f77bcf86cd799439082", enabled: false, noindex: true, ...doc };
      pubStore.push(item);
      return item;
    };
    PublicProfile.findOneAndUpdate = async (q, update) => {
      const item = pubStore.find((p) => String(p.userId) === String(q.userId));
      if (!item) return null;
      Object.assign(item, update.$set || {});
      return item;
    };
    LessonProgress.countDocuments = async () => 3;
  });

  after(() => {
    Note.find = originals.noteFind;
    Note.create = originals.noteCreate;
    Note.findOneAndDelete = originals.noteDelete;
    PublicProfile.findOne = originals.pubFindOne;
    PublicProfile.create = originals.pubCreate;
    PublicProfile.findOneAndUpdate = originals.pubUpdate;
    LessonProgress.countDocuments = originals.lpCount;
  });

  it("maps diagnostic boundary scores and computes voice WPM + filler metrics", () => {
    assert.equal(suggestLevelFromScore(0), "beginner");
    assert.equal(suggestLevelFromScore(3), "beginner");
    assert.equal(suggestLevelFromScore(4), "intermediate");
    assert.equal(suggestLevelFromScore(7), "intermediate");
    assert.equal(suggestLevelFromScore(8), "advanced");
    assert.equal(suggestLevelFromScore(10), "advanced");

    const voice = analyzeVoiceMetrics("Um I like basically built an API in Node", 30);
    assert.equal(voice.wordCount, 9);
    assert.equal(voice.totalFillers, 3);
    assert.ok(voice.privacyNotice.includes("do not store audio"));
    assert.ok(!stripUnsafeHtml("<script>alert(1)</script>safe").includes("<script>"));
  });

  it("protects personal notes from XSS and cross-user access", async () => {
    const created = await request("/api/part-d/notes", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Note 1", body: "<script>alert(1)</script>Hello" }),
    });
    assert.equal(created.status, 201);
    const body = await created.json();
    assert.ok(!body.note.body.includes("<script>"));

    const u2Notes = await request("/api/part-d/notes", {
      headers: { Authorization: `Bearer ${token2}` },
    });
    assert.equal((await u2Notes.json()).notes.length, 0);
  });

  it("enforces opt-in public profile 404 when disabled and allow-list when enabled", async () => {
    const myPub = await request("/api/part-d/public-profile", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    const slug = (await myPub.json()).profile.slug;

    const disabledRes = await request(`/api/part-d/p/${slug}`);
    assert.equal(disabledRes.status, 404);

    await request("/api/part-d/public-profile", {
      method: "PUT",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: true, displayName: "Rishi", targetRole: "Backend Engineer" }),
    });

    const enabledRes = await request(`/api/part-d/p/${slug}`);
    assert.equal(enabledRes.status, 200);
    const pubJson = (await enabledRes.json()).publicProfile;
    assert.equal(pubJson.displayName, "Rishi");
    assert.equal(pubJson.email, undefined);
    assert.equal(pubJson.userId, undefined);
  });

  it("generates cover letter drafts and provides answer coaching", async () => {
    const cl = await request("/api/part-d/cover-letter", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ targetRole: "Backend Engineer", company: "Acme", highlights: "Node.js APIs" }),
    });
    assert.equal(cl.status, 200);
    assert.ok((await cl.json()).drafts.connectionNote.length <= 300);

    const coach = await request("/api/part-d/coach", {
      method: "POST",
      headers: { Authorization: `Bearer ${token1}`, "Content-Type": "application/json" },
      body: JSON.stringify({ question: "What is REST?", answer: "Stateless HTTP API", keyPoints: ["stateless", "resources"] }),
    });
    assert.equal(coach.status, 200);
    const coachBody = await coach.json();
    assert.ok(coachBody.coach.label.includes("AI-generated"));
  });
});

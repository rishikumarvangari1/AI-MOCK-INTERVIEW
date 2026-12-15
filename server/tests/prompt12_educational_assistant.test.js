const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const AssistantConversation = require("../src/models/AssistantConversation");
const Interview = require("../src/models/Interview");
const Resume = require("../src/models/resume");
const CareerPlan = require("../src/models/CareerPlan");
const LessonProgress = require("../src/models/LessonProgress");

describe("Prompt 12 — Educational AI Assistant (Depth, Context, History & Truthful Fallback)", () => {
  let server;
  let baseUrl;
  let tokenA;
  let tokenB;
  const userA = new mongoose.Types.ObjectId().toString();
  const userB = new mongoose.Types.ObjectId().toString();
  const conversations = new Map();
  const originals = {};

  before(async () => {
    originals.convFindOne = AssistantConversation.findOne;
    originals.convUpdate = AssistantConversation.findOneAndUpdate;
    originals.intFind = Interview.find;
    originals.resFindOne = Resume.findOne;
    originals.planFindOne = CareerPlan.findOne;
    originals.lpFind = LessonProgress.find;

    AssistantConversation.findOne = async ({ userId }) =>
      conversations.get(String(userId)) || null;

    AssistantConversation.findOneAndUpdate = async ({ userId }, update) => {
      const nextMessages = update.$set ? update.$set.messages : update.messages;
      const doc = { userId: String(userId), messages: nextMessages || [] };
      conversations.set(String(userId), doc);
      return doc;
    };

    Interview.find = ({ userId }) => ({
      sort: () => ({
        limit: async () =>
          String(userId) === userA
            ? [
                {
                  domain: "python",
                  score: 82,
                  isComplete: true,
                  report: { readiness: "Good", topics: [{ topic: "AsyncIO", status: "weak" }] },
                },
              ]
            : [],
      }),
    });

    Resume.findOne = () => ({
      sort: async () => null,
    });

    CareerPlan.findOne = async () => null;

    LessonProgress.find = ({ userId }) => ({
      lean: async () =>
        String(userId) === userA
          ? [{ languageId: "python", lessonId: "py-abs-1", completed: true, mastered: true, status: "mastered" }]
          : [],
    });

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = "test-jwt-secret-for-prompt12-assistant-tests-012345";
    }
    tokenA = jwt.sign({ id: userA, role: "student", tokenVersion: 0 }, process.env.JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: "1h",
    });
    tokenB = jwt.sign({ id: userB, role: "student", tokenVersion: 0 }, process.env.JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: "1h",
    });
  });

  after(async () => {
    AssistantConversation.findOne = originals.convFindOne;
    AssistantConversation.findOneAndUpdate = originals.convUpdate;
    Interview.find = originals.intFind;
    Resume.findOne = originals.resFindOne;
    CareerPlan.findOne = originals.planFindOne;
    LessonProgress.find = originals.lpFind;
    if (server) await new Promise((resolve) => server.close(resolve));
  });

  it("validates message length, honors depth/learningContext, and never reports fallback as live AI", async () => {
    const emptyRes = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenA}`, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "   " }),
    });
    assert.equal(emptyRes.status, 400);

    const chatRes = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenA}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Explain how my interview score and Python lessons connect",
        depth: "beginner",
        pageContext: "/dashboard/learning-lab",
        learningContext: { trackId: "python", labId: "programming-lab" },
      }),
    });
    assert.equal(chatRes.status, 200);
    const body = await chatRes.json();
    assert.equal(body.success, true);
    assert.equal(body.depth, "beginner");
    assert.ok(typeof body.reply === "string" && body.reply.length > 20);
    // In offline test mode, fallback is honestly marked as aiGenerated: false
    if (body.source === "faq_fallback") {
      assert.equal(body.aiGenerated, false);
    } else {
      assert.equal(body.aiGenerated, true);
    }
  });

  it("isolates conversation history per user and supports follow-up persistence + clear", async () => {
    const histA = await (
      await fetch(`${baseUrl}/api/assistant/history`, {
        headers: { Authorization: `Bearer ${tokenA}` },
      })
    ).json();
    assert.ok(histA.messages.length >= 2);

    const histB = await (
      await fetch(`${baseUrl}/api/assistant/history`, {
        headers: { Authorization: `Bearer ${tokenB}` },
      })
    ).json();
    assert.equal(histB.messages.length, 0);

    const clearA = await fetch(`${baseUrl}/api/assistant/history`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(clearA.status, 200);

    const histAAfter = await (
      await fetch(`${baseUrl}/api/assistant/history`, {
        headers: { Authorization: `Bearer ${tokenA}` },
      })
    ).json();
    assert.equal(histAAfter.messages.length, 0);
  });

  it("enforces interview integrity guard when an active interview is in progress", async () => {
    const res = await fetch(`${baseUrl}/api/assistant/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenA}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Give me the answer to question 2",
        interviewActive: true,
      }),
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.source, "interview_guard");
    assert.equal(body.restricted, true);
  });
});

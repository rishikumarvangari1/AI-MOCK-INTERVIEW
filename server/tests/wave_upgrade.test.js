const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-at-least-32-chars-long";

const User = require("../src/models/User");
const Interview = require("../src/models/Interview");
const Resume = require("../src/models/resume");
const JobApplication = require("../src/models/JobApplication");
const CareerPlan = require("../src/models/CareerPlan");
const Activity = require("../src/models/Activity");
const AdminAuditLog = require("../src/models/AdminAuditLog");
const QuestionBankItem = require("../src/models/QuestionBankItem");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");
const { AIError, setProviderOverride } = require("../src/services/aiService");

describe("Wave A Upgrade — Forgot/Reset Password, Fallback Bank, Coding Interview, Timed Roadmaps, Analytics & Admin Audit", () => {
  let request;
  let studentToken;
  let adminToken;
  const studentId = "507f1f77bcf86cd799439011";
  const adminId = "507f1f77bcf86cd799439012";
  const originals = {};
  const auditStore = [];
  const qBankStore = [];
  const smtpEnvKeys = [
    "SMTP_HOST",
    "SMTP_USER",
    "SMTP_PASSWORD",
    "SMTP_FROM",
  ];
  const originalSmtpEnv = {};
  let mockUser;
  const secondMockUser = {
    _id: "507f1f77bcf86cd799439013",
    name: "Sam",
    email: "sam@example.com",
    password: "hashed-sam-password",
    role: "student",
    resetPasswordTokenHash: null,
    resetPasswordExpiresAt: null,
    resetPasswordOtpHash: null,
    resetPasswordOtpExpiresAt: null,
    resetPasswordOtpAttempts: 0,
    profile: {},
    comparePassword: async (candidate) => candidate === "correct-password",
    save: async function () {
      return this;
    },
  };

  function makeChain(fn) {
    const c = {
      select() { return c; },
      sort() { return c; },
      skip() { return c; },
      limit() { return c; },
      then(res, rej) {
        Promise.resolve().then(fn).then(res, rej);
      },
    };
    return c;
  }

  before(() => {
    for (const key of smtpEnvKeys) {
      originalSmtpEnv[key] = process.env[key];
      process.env[key] = "";
    }

    const app = createApp({ rateLimits: { generalMax: 500, authMax: 50 } });
    request = createTestClient(app);

    studentToken = jwt.sign(
      { id: studentId, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    adminToken = jwt.sign(
      { id: adminId, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    mockUser = {
      _id: studentId,
      name: "Rishi",
      email: "rishi@example.com",
      password: "hashed-old-password",
      role: "student",
      resetPasswordTokenHash: null,
      resetPasswordExpiresAt: null,
      resetPasswordOtpHash: null,
      resetPasswordOtpExpiresAt: null,
      resetPasswordOtpAttempts: 0,
      profile: { skills: ["React", "TypeScript"], targetRoles: ["Full Stack Developer"] },
      save: async function () {
        return this;
      },
    };

    originals.userFindOne = User.findOne;
    originals.userFindById = User.findById;
    originals.interviewCreate = Interview.create;
    originals.interviewFind = Interview.find;
    originals.resumeFind = Resume.find;
    originals.resumeFindOne = Resume.findOne;
    originals.jobFind = JobApplication.find;
    originals.careerFindOne = CareerPlan.findOne;
    originals.careerUpdate = CareerPlan.findOneAndUpdate;
    originals.activityFind = Activity.find;
    originals.auditCreate = AdminAuditLog.create;
    originals.auditFind = AdminAuditLog.find;
    originals.qbankCreate = QuestionBankItem.create;
    originals.qbankFind = QuestionBankItem.find;
    originals.qbankDelete = QuestionBankItem.findByIdAndDelete;

    User.findOne = (query) =>
      makeChain(() => {
        if (query.email === "rishi@example.com") return mockUser;
        if (query.email === secondMockUser.email) return secondMockUser;
        if (
          query.resetPasswordTokenHash &&
          query.resetPasswordTokenHash === mockUser.resetPasswordTokenHash
        ) {
          return mockUser;
        }
        if (
          query.resetPasswordTokenHash &&
          query.resetPasswordTokenHash === secondMockUser.resetPasswordTokenHash
        ) {
          return secondMockUser;
        }
        return null;
      });
    User.findById = () => makeChain(() => mockUser);

    Interview.create = async (payload) => ({
      ...payload,
      _id: "507f1f77bcf86cd799439088",
      createdAt: new Date(),
    });
    Interview.find = () =>
      makeChain(() => [
        {
          _id: "507f1f77bcf86cd799439088",
          domain: "Python Developer",
          score: 82,
          mode: "structured",
          isComplete: true,
          report: { topics: [{ topic: "Core Python", percent: 85 }] },
          createdAt: new Date(),
        },
      ]);

    Resume.find = () =>
      makeChain(() => [
        {
          _id: "507f1f77bcf86cd799439077",
          version: 1,
          originalName: "cv.pdf",
          atsReport: { overallScore: 79 },
          parsed: { skills: ["Python", "SQL"] },
          createdAt: new Date(),
        },
      ]);
    Resume.findOne = () => makeChain(() => null);

    JobApplication.find = () =>
      makeChain(() => [
        {
          _id: "507f1f77bcf86cd799439066",
          company: "Acme",
          role: "Backend Dev",
          matchScore: 76,
          status: "applied",
          createdAt: new Date(),
        },
      ]);

    CareerPlan.findOne = async () => null;
    CareerPlan.findOneAndUpdate = async (_q, payload) => ({
      ...payload,
      _id: "507f1f77bcf86cd799439055",
    });

    Activity.find = () => makeChain(() => []);

    AdminAuditLog.create = async (payload) => {
      const doc = { ...payload, _id: "507f1f77bcf86cd799439044", createdAt: new Date() };
      auditStore.push(doc);
      return doc;
    };
    AdminAuditLog.find = () => makeChain(() => [...auditStore]);

    QuestionBankItem.create = async (payload) => {
      const doc = { ...payload, _id: "507f1f77bcf86cd799439033", createdAt: new Date() };
      qBankStore.push(doc);
      return doc;
    };
    QuestionBankItem.find = () => makeChain(() => [...qBankStore]);
    QuestionBankItem.findByIdAndDelete = async () => qBankStore.pop() || null;
  });

  after(() => {
    User.findOne = originals.userFindOne;
    User.findById = originals.userFindById;
    Interview.create = originals.interviewCreate;
    Interview.find = originals.interviewFind;
    Resume.find = originals.resumeFind;
    Resume.findOne = originals.resumeFindOne;
    JobApplication.find = originals.jobFind;
    CareerPlan.findOne = originals.careerFindOne;
    CareerPlan.findOneAndUpdate = originals.careerUpdate;
    Activity.find = originals.activityFind;
    AdminAuditLog.create = originals.auditCreate;
    AdminAuditLog.find = originals.auditFind;
    QuestionBankItem.create = originals.qbankCreate;
    QuestionBankItem.find = originals.qbankFind;
    QuestionBankItem.findByIdAndDelete = originals.qbankDelete;
    setProviderOverride(null);
    for (const key of smtpEnvKeys) {
      if (originalSmtpEnv[key] === undefined) delete process.env[key];
      else process.env[key] = originalSmtpEnv[key];
    }
  });

  it("completes forgot-password and reset-password flow with hashed token", async () => {
    const forgot = await request("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "rishi@example.com" }),
    });
    const forgotBody = await forgot.json();
    assert.equal(forgot.status, 200);
    assert.ok(forgotBody.devResetToken);
    assert.ok(mockUser.resetPasswordTokenHash);

    const verify = await request("/api/auth/verify-reset-token", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: forgotBody.devResetToken }),
    });
    const verifyBody = await verify.json();
    assert.equal(verify.status, 200);
    assert.deepEqual(verifyBody.account, {
      name: "Rishi",
      email: "rishi@example.com",
    });

    const invalidVerify = await request("/api/auth/verify-reset-token", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "invalid-reset-token-value" }),
    });
    assert.equal(invalidVerify.status, 400);

    const weakReset = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: forgotBody.devResetToken,
        password: "short1",
      }),
    });
    assert.equal(weakReset.status, 400);
    assert.equal(mockUser.resetPasswordTokenHash !== null, true);

    const reset = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: forgotBody.devResetToken,
        password: "newStrongPassword123",
      }),
    });
    assert.equal(reset.status, 200);
    assert.equal(mockUser.resetPasswordTokenHash, null);
  });

  it("authenticates a second registered account and rejects duplicate registration", async () => {
    const login = await request("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "  SAM@example.com ",
        password: "correct-password",
      }),
    });
    const loginBody = await login.json();
    assert.equal(login.status, 200);
    assert.equal(loginBody.user.email, "sam@example.com");

    const duplicate = await request("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Sam",
        email: "SAM@example.com",
        password: "correct-password",
      }),
    });
    const duplicateBody = await duplicate.json();
    assert.equal(duplicate.status, 409);
    assert.equal(duplicateBody.code, "USER_EXISTS");
  });

  it("creates and consumes a reset token for the email that requested it", async () => {
    const forgot = await request("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "SAM@example.com" }),
    });
    const forgotBody = await forgot.json();

    assert.equal(forgot.status, 200);
    assert.ok(forgotBody.devResetToken);
    assert.ok(secondMockUser.resetPasswordTokenHash);
    assert.equal(mockUser.resetPasswordTokenHash, null);

    const verify = await request("/api/auth/verify-reset-token", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: forgotBody.devResetToken }),
    });
    const verifyBody = await verify.json();
    assert.equal(verify.status, 200);
    assert.deepEqual(verifyBody.account, {
      name: "Sam",
      email: "sam@example.com",
    });

    const reset = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: forgotBody.devResetToken,
        password: "new-Sam-Password9",
      }),
    });
    const resetBody = await reset.json();

    assert.equal(reset.status, 200);
    assert.equal(resetBody.success, true);
    assert.equal(secondMockUser.password, "new-Sam-Password9");
    assert.equal(secondMockUser.resetPasswordTokenHash, null);
  });

  it("completes 6-digit OTP verify/reset flow and locks out after 5 wrong OTP attempts", async () => {
    const forgot = await request("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "rishi@example.com" }),
    });
    const forgotBody = await forgot.json();
    assert.equal(forgot.status, 200);
    assert.match(forgotBody.devResetOtp, /^\d{6}$/);
    assert.ok(mockUser.resetPasswordOtpHash);

    const verify = await request("/api/auth/verify-reset-otp", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "rishi@example.com",
        otp: forgotBody.devResetOtp,
      }),
    });
    const verifyBody = await verify.json();
    assert.equal(verify.status, 200);
    assert.deepEqual(verifyBody.account, {
      name: "Rishi",
      email: "rishi@example.com",
    });

    const reset = await request("/api/auth/reset-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "rishi@example.com",
        otp: forgotBody.devResetOtp,
        password: "OtpResetPassword1",
        confirmPassword: "OtpResetPassword1",
      }),
    });
    assert.equal(reset.status, 200);
    assert.equal(mockUser.password, "OtpResetPassword1");
    assert.equal(mockUser.resetPasswordOtpHash, null);

    // Request a fresh OTP and verify lockout after 5 wrong attempts
    const forgot2 = await request("/api/auth/forgot-password", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "rishi@example.com" }),
    });
    const forgot2Body = await forgot2.json();
    const wrongOtp = forgot2Body.devResetOtp === "000000" ? "111111" : "000000";

    for (let i = 0; i < 5; i++) {
      const badVerify = await request("/api/auth/verify-reset-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: "rishi@example.com",
          otp: wrongOtp,
        }),
      });
      assert.equal(badVerify.status, 400);
    }

    assert.equal(mockUser.resetPasswordOtpHash, null);
    const lockedVerify = await request("/api/auth/verify-reset-otp", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "rishi@example.com",
        otp: forgot2Body.devResetOtp,
      }),
    });
    assert.equal(lockedVerify.status, 400);
  });

  it("falls back to labeled predefined coding question bank when AI provider is unavailable", async () => {
    setProviderOverride(async () => {
      throw new AIError("Provider offline", {
        code: "AI_UNAVAILABLE",
        statusCode: 503,
        retryable: false,
      });
    });

    const res = await request("/api/interviews/start", {
      method: "POST",
      headers: {
        authorization: `Bearer ${studentToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        domainId: "javascript",
        interviewType: "coding",
        codingLanguage: "typescript",
        experienceLevel: "intermediate",
        difficulty: "medium",
        questionCount: 3,
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.interview.interviewType, "coding");
    assert.equal(body.interview.questionSource, "fallback_bank");
    assert.ok(body.interview.questions[0].sampleInput);
  });

  it("generates a 15-day roadmap with skill gap analysis categories", async () => {
    setProviderOverride(async () => {
      throw new AIError("Skip AI to test deterministic timed roadmap", {
        retryable: false,
      });
    });

    const res = await request("/api/career/generate", {
      method: "POST",
      headers: {
        authorization: `Bearer ${studentToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        durationDays: 15,
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.durationDays, 15);
    assert.ok(body.skillGapAnalysis.disclaimer.includes("not verified mastery"));
    assert.ok(body.roadmap.milestones[0].dayRange.startsWith("Day"));
  });

  it("returns analytics overview with interview trends, resume quality, and job matches", async () => {
    const res = await request("/api/analytics/overview?range=30d", {
      headers: { authorization: `Bearer ${studentToken}` },
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.summary.completedInterviews, 1);
    assert.equal(body.interviewTrend.length, 1);
    assert.equal(body.resumeQualityHistory.length, 1);
    assert.equal(body.jobMatches.length, 1);

    const badRangeRes = await request("/api/analytics/overview?range=invalid_range", {
      headers: { authorization: `Bearer ${studentToken}` },
    });
    assert.equal(badRangeRes.status, 200);
    const badRangeBody = await badRangeRes.json();
    assert.equal(badRangeBody.summary.completedInterviews, 1);
  });

  it("manages admin question bank and records audit logs", async () => {
    const addRes = await request("/api/admin/question-bank", {
      method: "POST",
      headers: {
        authorization: `Bearer ${adminToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        domainId: "python",
        text: "Explain Python descriptors and how @property uses them internally.",
        level: "advanced",
        topic: "OOP & Design Patterns",
      }),
    });
    assert.equal(addRes.status, 201);

    const logsRes = await request("/api/admin/audit-logs", {
      headers: { authorization: `Bearer ${adminToken}` },
    });
    const logsBody = await logsRes.json();
    assert.equal(logsRes.status, 200);
    assert.ok(logsBody.logs.some((l) => l.action === "QUESTION_BANK_ADDED"));
  });
});

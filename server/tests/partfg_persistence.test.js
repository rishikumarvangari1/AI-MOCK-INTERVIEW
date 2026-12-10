const { after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { createApp } = require("../src/app");
const { createTestClient } = require("./helpers/httpTestClient");

const authMiddleware = require("../src/middleware/authMiddleware");
const Note = require("../src/models/Note");
const Interview = require("../src/models/Interview");
const Resume = require("../src/models/resume");
const JobApplication = require("../src/models/JobApplication");
const AssistantConversation = require("../src/models/AssistantConversation");
const PartFSandboxItem = require("../src/models/PartFSandboxItem");
const PartFApiKey = require("../src/models/PartFApiKey");
const PartFCalendarToken = require("../src/models/PartFCalendarToken");
const partF = require("../src/controllers/partFController");
const partG = require("../src/controllers/partGController");
const apiKeyAuthMiddleware = require("../src/middleware/apiKeyAuthMiddleware");

const originals = {
  noteCreate: Note.create,
  noteFind: Note.find,
  interviewFind: Interview.find,
  interviewCountDocuments: Interview.countDocuments,
  resumeFind: Resume.find,
  jobApplicationFind: JobApplication.find,
  assistantConversationCountDocuments: AssistantConversation.countDocuments,
  sandboxCreate: PartFSandboxItem.create,
  sandboxFind: PartFSandboxItem.find,
  sandboxDeleteMany: PartFSandboxItem.deleteMany,
  apiKeyCreate: PartFApiKey.create,
  apiKeyFind: PartFApiKey.find,
  apiKeyFindOne: PartFApiKey.findOne,
  apiKeyDeleteOne: PartFApiKey.deleteOne,
  apiKeyDeleteMany: PartFApiKey.deleteMany,
  calendarTokenCreate: PartFCalendarToken.create,
  calendarTokenFindOne: PartFCalendarToken.findOne,
  calendarTokenDeleteMany: PartFCalendarToken.deleteMany,
};

function response() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    setHeader(name, value) {
      this.headers = { ...this.headers, [name]: value };
    },
    send(body) {
      this.sentBody = body;
      return this;
    },
  };
}

function query(result) {
  const chain = {
    sort() {
      return chain;
    },
    skip() {
      return chain;
    },
    limit() {
      return chain;
    },
    select() {
      return chain;
    },
    lean() {
      return Promise.resolve(result);
    },
  };
  return chain;
}

after(() => {
  Note.create = originals.noteCreate;
  Note.find = originals.noteFind;
  Interview.find = originals.interviewFind;
  Interview.countDocuments = originals.interviewCountDocuments;
  Resume.find = originals.resumeFind;
  JobApplication.find = originals.jobApplicationFind;
  AssistantConversation.countDocuments =
    originals.assistantConversationCountDocuments;
  PartFSandboxItem.create = originals.sandboxCreate;
  PartFSandboxItem.find = originals.sandboxFind;
  PartFSandboxItem.deleteMany = originals.sandboxDeleteMany;
  PartFApiKey.create = originals.apiKeyCreate;
  PartFApiKey.find = originals.apiKeyFind;
  PartFApiKey.findOne = originals.apiKeyFindOne;
  PartFApiKey.deleteOne = originals.apiKeyDeleteOne;
  PartFApiKey.deleteMany = originals.apiKeyDeleteMany;
  PartFCalendarToken.create = originals.calendarTokenCreate;
  PartFCalendarToken.findOne = originals.calendarTokenFindOne;
  PartFCalendarToken.deleteMany = originals.calendarTokenDeleteMany;
});

test("journal and Part G logs use the persisted Note schema fields", async () => {
  const userId = new mongoose.Types.ObjectId();
  Note.create = async (entry) => entry;

  const journalRes = response();
  await partF.createJournalEntry(
    { user: { _id: userId }, body: { title: "Reflection", content: "Learned indexes." } },
    journalRes
  );
  assert.equal(journalRes.statusCode, 201);
  assert.equal(journalRes.body.entry.userId, userId);
  assert.equal(journalRes.body.entry.entityType, "journal");
  assert.equal(journalRes.body.entry.body, "Learned indexes.");
  await new Note(journalRes.body.entry).validate();

  const dailyRes = response();
  await partG.dailyLogCreate(
    { user: { _id: userId }, body: { date: "2026-12-10", summary: "Built a feature." } },
    dailyRes
  );
  assert.equal(dailyRes.body.entry.entityType, "daily-log");
  assert.equal(dailyRes.body.entry.body, "Built a feature.");
  await new Note(dailyRes.body.entry).validate();

  const experienceRes = response();
  await partG.createExperienceLog(
    { user: { _id: userId }, body: { companyOrRole: "Interview", notes: "Discussed APIs." } },
    experienceRes
  );
  assert.equal(experienceRes.body.entry.entityType, "experience");
  assert.equal(experienceRes.body.entry.body, "Discussed APIs.");
  await new Note(experienceRes.body.entry).validate();
});

test("journey timeline scopes data by userId and uses persisted model fields", async () => {
  const userId = new mongoose.Types.ObjectId();
  const createdAt = new Date("2026-12-10T12:00:00Z");
  const queries = {};
  Interview.find = (filter) => {
    queries.interviews = filter;
    return query([{ _id: "interview-1", domain: "Backend", level: "advanced", overallScore: 8, createdAt }]);
  };
  Resume.find = (filter) => {
    queries.resumes = filter;
    return query([{ _id: "resume-1", originalName: "cv.pdf", atsReport: { overallScore: 82 }, createdAt }]);
  };
  JobApplication.find = (filter) => {
    queries.jobs = filter;
    return query([{ _id: "job-1", role: "Engineer", company: "Example", status: "applied", createdAt }]);
  };
  Note.find = (filter) => {
    queries.notes = filter;
    return query([{ _id: "note-1", entityType: "journal", title: "Reflection", body: "Reviewed indexes.", createdAt }]);
  };

  const res = response();
  await partF.getJourneyTimeline({ user: { _id: userId } }, res);

  for (const filter of Object.values(queries)) {
    assert.deepEqual(filter, { userId });
  }
  assert.equal(res.body.events.length, 4);
  assert.ok(res.body.events.some((event) => event.title === "Resume Analysis: cv.pdf" && event.detail === "Readiness check: 82%"));
  assert.ok(res.body.events.some((event) => event.type === "journal" && event.detail === "Reviewed indexes."));
});

test("Part G portability export scopes models by userId", async () => {
  const userId = new mongoose.Types.ObjectId();
  const queries = {};
  Note.find = (filter) => {
    queries.notes = filter;
    return query([]);
  };
  JobApplication.find = (filter) => {
    queries.jobs = filter;
    return query([]);
  };
  Interview.find = (filter) => {
    queries.interviews = filter;
    return query([]);
  };

  const res = response();
  await partG.portabilityExport({ user: { _id: userId } }, res);

  for (const filter of Object.values(queries)) {
    assert.deepEqual(filter, { userId });
  }
  assert.equal(res.body.success, true);
});

test("auth middleware supplies the id aliases used by existing controllers", () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const secret = "test-jwt-secret-key-at-least-32-chars-long";
  process.env.JWT_SECRET = secret;
  const token = jwt.sign({ id: userId, role: "student" }, secret);
  const req = { headers: { authorization: `Bearer ${token}` } };
  let nextCalled = false;

  authMiddleware(req, response(), () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, userId);
  assert.equal(req.user._id, userId);
});

test("sandbox items persist through the model instead of process memory", async () => {
  const userId = new mongoose.Types.ObjectId();
  const records = [];
  PartFSandboxItem.create = async (data) => {
    const record = { ...data, _id: new mongoose.Types.ObjectId() };
    records.push(record);
    return record;
  };
  PartFSandboxItem.find = (filter) => {
    assert.deepEqual(filter, { userId });
    const chain = {
      sort() {
        return chain;
      },
      skip() {
        return chain;
      },
      limit() {
        return chain;
      },
      select() {
        return chain;
      },
      lean() {
        return Promise.resolve(records);
      },
    };
    return chain;
  };
  PartFSandboxItem.deleteMany = async () => ({ deletedCount: 0 });

  const createRes = response();
  await partF.sandboxCreate(
    { user: { _id: userId }, body: { name: "Persisted task" } },
    createRes
  );
  assert.equal(createRes.statusCode, 201);

  const listRes = response();
  await partF.sandboxList({ user: { _id: userId } }, listRes);
  assert.deepEqual(listRes.body.items, [
    { id: String(records[0]._id), name: "Persisted task", status: "open" },
  ]);
});

test("read-only API keys are stored hashed, authenticate export requests, and revoke", async () => {
  const userId = new mongoose.Types.ObjectId();
  const records = [];
  PartFApiKey.create = async (data) => {
    const record = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() };
    records.push(record);
    return record;
  };
  PartFApiKey.find = (filter) => {
    assert.deepEqual(filter, { userId });
    const chain = {
      sort() {
        return chain;
      },
      skip() {
        return chain;
      },
      select() {
        return chain;
      },
      lean() {
        return Promise.resolve(records);
      },
    };
    return chain;
  };
  PartFApiKey.findOne = (filter) => ({
    select() {
      return this;
    },
    lean: async () => records.find((record) => record.tokenHash === filter.tokenHash) || null,
  });
  PartFApiKey.deleteOne = async (filter) => {
    const index = records.findIndex(
      (record) => record.userId.equals(filter.userId) && record.keyId === filter.keyId
    );
    if (index >= 0) records.splice(index, 1);
    return { deletedCount: index >= 0 ? 1 : 0 };
  };
  PartFApiKey.deleteMany = async () => ({ deletedCount: 0 });

  const createRes = response();
  await partF.createApiKey(
    { user: { _id: userId }, body: { label: "Read-only" } },
    createRes
  );
  const rawToken = createRes.body.token;
  assert.ok(rawToken);
  assert.notEqual(records[0].tokenHash, rawToken);

  const req = { headers: { "x-api-key": rawToken } };
  let nextCalled = false;
  await apiKeyAuthMiddleware(req, response(), () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.user._id, String(userId));
  assert.equal(req.user.apiKey, true);

  const listRes = response();
  await partF.listApiKeys({ user: { _id: userId } }, listRes);
  assert.deepEqual(listRes.body.keys[0], {
    id: records[0].keyId,
    label: "Read-only",
    prefix: records[0].prefix,
    createdAt: records[0].createdAt,
  });

  Note.find = () => query([]);
  JobApplication.find = () => query([]);
  const request = createTestClient(createApp());
  const exportRes = await request("/api/part-f/export", {
    headers: { "x-api-key": rawToken },
  });
  const exportBody = await exportRes.json();
  assert.equal(exportRes.status, 200);
  assert.equal(exportBody.scope, "read-only");
  assert.deepEqual(exportBody.notes, []);
  assert.deepEqual(exportBody.jobs, []);

  await partF.revokeApiKey(
    { user: { _id: userId }, params: { id: records[0].keyId } },
    response()
  );
  assert.equal(records.length, 0);

  const revokedRes = response();
  await apiKeyAuthMiddleware(
    { headers: { "x-api-key": rawToken } },
    revokedRes,
    () => assert.fail("Revoked API key must not authenticate")
  );
  assert.equal(revokedRes.statusCode, 401);
  assert.equal(revokedRes.body.code, "INVALID_API_KEY");
});

test("API key creation retains at most the five newest keys per account", async () => {
  const userId = new mongoose.Types.ObjectId();
  const records = [];
  let createdAt = 0;
  PartFApiKey.create = async (data) => {
    const record = {
      ...data,
      _id: new mongoose.Types.ObjectId(),
      createdAt: new Date(++createdAt),
    };
    records.push(record);
    return record;
  };
  PartFApiKey.find = (filter) => {
    assert.deepEqual(filter, { userId });
    let offset = 0;
    const chain = {
      sort() {
        return chain;
      },
      skip(value) {
        offset = value;
        return chain;
      },
      select() {
        return chain;
      },
      lean() {
        return Promise.resolve(
          records
            .filter((record) => record.userId.equals(userId))
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(offset)
        );
      },
    };
    return chain;
  };
  PartFApiKey.deleteMany = async (filter) => {
    const ids = new Set(filter._id.$in.map(String));
    const before = records.length;
    for (let index = records.length - 1; index >= 0; index -= 1) {
      if (ids.has(String(records[index]._id))) records.splice(index, 1);
    }
    return { deletedCount: before - records.length };
  };

  for (let index = 1; index <= 6; index += 1) {
    await partF.createApiKey(
      { user: { _id: userId }, body: { label: `Key ${index}` } },
      response()
    );
  }

  assert.equal(records.length, 5);
  assert.equal(records.some((record) => record.label === "Key 1"), false);
  assert.equal(records.some((record) => record.label === "Key 6"), true);
});

test("calendar feed tokens are stored as hashes and can be revoked", async () => {
  const userId = new mongoose.Types.ObjectId();
  const records = [];
  PartFCalendarToken.create = async (data) => {
    const record = { ...data, _id: new mongoose.Types.ObjectId() };
    records.push(record);
    return record;
  };
  PartFCalendarToken.findOne = (filter) => ({
    select() {
      return this;
    },
    lean: async () => records.find((record) => record.tokenHash === filter.tokenHash) || null,
  });
  PartFCalendarToken.deleteMany = async (filter) => {
    const before = records.length;
    for (let index = records.length - 1; index >= 0; index -= 1) {
      if (
        records[index].userId.equals(filter.userId) &&
        (!filter._id || !records[index]._id.equals(filter._id.$ne))
      ) {
        records.splice(index, 1);
      }
    }
    return { deletedCount: before - records.length };
  };
  JobApplication.find = () => query([]);

  const createRes = response();
  await partF.createIcsToken({ user: { _id: userId } }, createRes);
  const token = createRes.body.token;
  assert.match(createRes.body.feedPath, new RegExp(`${token}\\.ics$`));
  assert.notEqual(records[0].tokenHash, token);

  const feedRes = response();
  await partF.serveIcsFeed({ params: { token: `${token}.ics` } }, feedRes);
  assert.equal(feedRes.statusCode, 200);
  assert.match(feedRes.headers["Content-Type"], /text\/calendar/);

  const replacementRes = response();
  await partF.createIcsToken({ user: { _id: userId } }, replacementRes);
  const replacementToken = replacementRes.body.token;
  assert.equal(records.length, 1);
  const rotatedRes = response();
  await partF.serveIcsFeed({ params: { token: `${token}.ics` } }, rotatedRes);
  assert.equal(rotatedRes.statusCode, 404);
  const replacementFeedRes = response();
  await partF.serveIcsFeed(
    { params: { token: `${replacementToken}.ics` } },
    replacementFeedRes
  );
  assert.equal(replacementFeedRes.statusCode, 200);

  await partF.revokeIcsToken({ user: { _id: userId } }, response());
  const revokedRes = response();
  await partF.serveIcsFeed(
    { params: { token: `${replacementToken}.ics` } },
    revokedRes
  );
  assert.equal(revokedRes.statusCode, 404);
});

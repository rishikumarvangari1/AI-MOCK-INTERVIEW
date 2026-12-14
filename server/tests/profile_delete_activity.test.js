const { test } = require("node:test");
const assert = require("node:assert/strict");

const User = require("../src/models/User");
const Interview = require("../src/models/Interview");
const Resume = require("../src/models/resume");
const Activity = require("../src/models/Activity");
const { deleteAccount } = require("../src/controllers/profileController");

test("account deletion removes activity records belonging to the account", async (t) => {
  const originals = {
    userFindByIdAndDelete: User.findByIdAndDelete,
    interviewDeleteMany: Interview.deleteMany,
    resumeDeleteMany: Resume.deleteMany,
    activityDeleteMany: Activity.deleteMany,
  };
  t.after(() => {
    User.findByIdAndDelete = originals.userFindByIdAndDelete;
    Interview.deleteMany = originals.interviewDeleteMany;
    Resume.deleteMany = originals.resumeDeleteMany;
    Activity.deleteMany = originals.activityDeleteMany;
  });

  const userId = "507f1f77bcf86cd799439011";
  const deletedCollections = [];
  User.findByIdAndDelete = async (id) =>
    String(id) === userId ? { _id: userId } : null;
  Interview.deleteMany = async (filter) => deletedCollections.push(["interviews", filter]);
  Resume.deleteMany = async (filter) => deletedCollections.push(["resumes", filter]);
  Activity.deleteMany = async (filter) => deletedCollections.push(["activities", filter]);

  const response = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await deleteAccount(
    {
      body: { confirmText: "DELETE" },
      user: { id: userId },
      requestId: "test-request",
    },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.success, true);
  assert.deepEqual(deletedCollections, [
    ["interviews", { userId }],
    ["resumes", { userId }],
    ["activities", { userId }],
  ]);
});

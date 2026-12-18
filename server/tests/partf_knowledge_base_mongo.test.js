const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const Note = require("../src/models/Note");
const PartFKnowledgeBase = require("../src/models/PartFKnowledgeBase");
const partF = require("../src/controllers/partFController");

let mongoServer;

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
  };
}

before(async () => {
  mongoServer = await MongoMemoryServer.create({
    binary: { version: process.env.MONGOMS_VERSION || "8.2.6" },
  });
  await mongoose.connect(mongoServer.getUri(), {
    dbName: "partf-knowledge-base-tests",
  });
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test("knowledge-base index persists in MongoDB, remains user-scoped, and deletes cleanly", async () => {
  const firstUserId = new mongoose.Types.ObjectId();
  const secondUserId = new mongoose.Types.ObjectId();
  const note = await Note.create({
    userId: firstUserId,
    title: "MongoDB durability",
    body: "MongoDB persistence keeps knowledge-base notes available after a process restart.",
  });
  await Note.create({
    userId: secondUserId,
    title: "Separate account",
    body: "Scala concurrency and functional programming.",
  });

  const indexRes = response();
  await partF.kbIndex({ user: { _id: firstUserId } }, indexRes);
  assert.equal(indexRes.statusCode, 200);
  assert.ok(indexRes.body.indexedChunks > 0);

  const savedIndex = await PartFKnowledgeBase.findOne({ userId: firstUserId }).lean();
  assert.ok(savedIndex);
  assert.equal(savedIndex.chunks[0].sourceId, String(note._id));
  assert.equal(savedIndex.chunks[0].title, note.title);

  const statusRes = response();
  await partF.kbStatus({ user: { _id: firstUserId } }, statusRes);
  assert.equal(statusRes.body.indexedChunks, savedIndex.chunks.length);

  const askRes = response();
  await partF.kbAsk(
    { user: { _id: firstUserId }, body: { question: "MongoDB persistence" } },
    askRes
  );
  assert.equal(askRes.body.citations[0].sourceId, String(note._id));

  const isolatedAskRes = response();
  await partF.kbAsk(
    { user: { _id: secondUserId }, body: { question: "MongoDB persistence" } },
    isolatedAskRes
  );
  assert.deepEqual(isolatedAskRes.body.citations, []);

  const deleteRes = response();
  await partF.kbDelete({ user: { _id: firstUserId } }, deleteRes);
  assert.equal(deleteRes.body.indexedChunks, 0);
  assert.equal(await PartFKnowledgeBase.exists({ userId: firstUserId }), null);
});

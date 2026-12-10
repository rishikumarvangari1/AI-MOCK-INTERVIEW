const test = require("node:test");
const assert = require("node:assert/strict");
const {
  enqueueOutboxEvent,
  processOutboxBatch,
  getOrFetchReadModel,
  invalidateReadModel,
  computeNdcgAtK,
  recordRequestTrace,
  getTraceTimeline,
  computeSloReport,
} = require("../src/services/partHOpsService");

test("F145: Outbox prevents duplicate delivery with idempotencyKey and processes pending items", () => {
  const first = enqueueOutboxEvent("idem-test-1", "email", { to: "a@b.com" });
  assert.equal(first.enqueued, true);
  const dup = enqueueOutboxEvent("idem-test-1", "email", { to: "a@b.com" });
  assert.equal(dup.enqueued, false);
  assert.equal(dup.duplicate, true);

  const batch = processOutboxBatch();
  assert.ok(batch.delivered >= 1);
});

test("F147: Single-flight cache coalesces concurrent calls and invalidates cleanly", async () => {
  let calls = 0;
  const fetcher = async () => {
    calls += 1;
    return { count: 42 };
  };
  const [a, b] = await Promise.all([
    getOrFetchReadModel("dash:u1", fetcher),
    getOrFetchReadModel("dash:u1", fetcher),
  ]);
  assert.equal(calls, 1);
  assert.deepEqual(a.value, { count: 42 });
  assert.deepEqual(b.value, { count: 42 });

  assert.equal(invalidateReadModel("dash:u1"), true);
  const after = await getOrFetchReadModel("dash:u1", fetcher);
  assert.equal(calls, 2);
  assert.equal(after.hit, false);
});

test("F152 & F171 & F172: NDCG@10, Request-ID trace timeline, and SLO report compute accurately", () => {
  assert.equal(computeNdcgAtK([3, 2, 1, 0], 10), 1);
  assert.ok(computeNdcgAtK([0, 1, 2, 3], 10) < 1);

  recordRequestTrace("req-xyz", "auth", 5, true);
  recordRequestTrace("req-xyz", "db", 15, true);
  const tl = getTraceTimeline("req-xyz");
  assert.equal(tl.length, 2);

  const slo = computeSloReport(99);
  assert.ok(slo.total >= 2);
  assert.equal(slo.successRate, 100);
});

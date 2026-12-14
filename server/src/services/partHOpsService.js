// Reliability, Caching, Search Ranking & Observability Services (F145, F147, F152, F171, F172)

// F145: Idempotent Outbox Queue
const outboxQueue = [];
const outboxKeys = new Set();

function enqueueOutboxEvent(idempotencyKey, type, payload = {}) {
  const key = String(idempotencyKey || "").trim();
  if (!key) return { enqueued: false, reason: "Missing idempotencyKey" };
  if (outboxKeys.has(key)) {
    return { enqueued: false, duplicate: true, reason: "Duplicate idempotencyKey ignored" };
  }
  outboxKeys.add(key);
  const item = {
    id: `ob-${outboxQueue.length + 1}`,
    idempotencyKey: key,
    type: String(type || "notification"),
    payload,
    status: "pending",
    attempts: 0,
    createdAt: new Date().toISOString(),
  };
  outboxQueue.push(item);
  return { enqueued: true, item };
}

function processOutboxBatch() {
  let delivered = 0;
  for (const item of outboxQueue) {
    if (item.status === "pending") {
      item.attempts += 1;
      item.status = "delivered";
      item.deliveredAt = new Date().toISOString();
      delivered += 1;
    }
  }
  return { delivered, total: outboxQueue.length };
}

function getOutboxSnapshot() {
  return outboxQueue.slice(-20);
}

// F147: Single-Flight Read-Model Cache with Explicit Invalidation
const readCache = new Map();
const inFlight = new Map();

async function getOrFetchReadModel(key, fetcher) {
  if (readCache.has(key)) {
    return { hit: true, value: readCache.get(key) };
  }
  if (inFlight.has(key)) {
    const value = await inFlight.get(key);
    return { hit: true, coalesced: true, value };
  }
  const promise = Promise.resolve().then(fetcher);
  inFlight.set(key, promise);
  try {
    const value = await promise;
    readCache.set(key, value);
    return { hit: false, value };
  } finally {
    inFlight.delete(key);
  }
}

function invalidateReadModel(key) {
  return readCache.delete(key);
}

// F152: NDCG@k Search Ranking Evaluation
function computeNdcgAtK(relevances = [], k = 10) {
  const list = (relevances || []).slice(0, k).map((r) => Math.max(0, Number(r) || 0));
  if (list.length === 0) return 0;
  const dcg = list.reduce((sum, rel, idx) => sum + rel / Math.log2(idx + 2), 0);
  const ideal = [...list].sort((a, b) => b - a);
  const idcg = ideal.reduce((sum, rel, idx) => sum + rel / Math.log2(idx + 2), 0);
  return idcg === 0 ? 0 : Number((dcg / idcg).toFixed(4));
}

// F171 & F172: Free-Tier SLOs & Distributed Request-ID Trace Timeline
const traceStore = new Map();
const sloCounters = { total: 0, success: 0, latenciesMs: [] };

function recordRequestTrace(requestId, stage, durationMs = 0, ok = true) {
  const id = String(requestId || "req-local");
  const list = traceStore.get(id) || [];
  list.push({ stage: String(stage), durationMs: Number(durationMs) || 0, ok: Boolean(ok), ts: new Date().toISOString() });
  traceStore.set(id, list.slice(-20));
  sloCounters.total += 1;
  if (ok) sloCounters.success += 1;
  sloCounters.latenciesMs.push(Number(durationMs) || 0);
  if (sloCounters.latenciesMs.length > 500) sloCounters.latenciesMs.shift();
}

function getTraceTimeline(requestId) {
  return traceStore.get(String(requestId || "")) || [];
}

function computeSloReport(targetPct = 99.0) {
  const total = sloCounters.total;
  const successRate = total === 0 ? 100 : Number(((sloCounters.success / total) * 100).toFixed(2));
  const sorted = [...sloCounters.latenciesMs].sort((a, b) => a - b);
  const p95Ms = sorted.length === 0 ? 0 : sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
  const errorBudgetRemainingPct = Number(Math.max(0, successRate - (100 - (100 - targetPct))).toFixed(2));
  return { total, successRate, p95Ms, targetPct, errorBudgetRemainingPct };
}

module.exports = {
  enqueueOutboxEvent,
  processOutboxBatch,
  getOutboxSnapshot,
  getOrFetchReadModel,
  invalidateReadModel,
  computeNdcgAtK,
  recordRequestTrace,
  getTraceTimeline,
  computeSloReport,
};

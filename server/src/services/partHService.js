// Part H Services: AI Engineering & Evidence-Informed Learning Science (F136-F139, F144, F174-F175)

// F138: Model Routing by Task and Cost
const MODEL_ROUTING_TABLE = {
  summarising: { primary: "gemini-2.0-flash-lite", fallbacks: ["groq/llama-3.1-8b-instant"], timeoutMs: 12000, maxTokens: 512, tier: "low-cost" },
  tutoring: { primary: "gemini-2.0-flash", fallbacks: ["groq/llama-3.3-70b-versatile"], timeoutMs: 20000, maxTokens: 900, tier: "balanced" },
  question_generation: { primary: "gemini-2.0-flash", fallbacks: ["openrouter/auto"], timeoutMs: 25000, maxTokens: 1500, tier: "balanced" },
  judging: { primary: "gemini-2.5-flash", fallbacks: ["groq/llama-3.3-70b-versatile"], timeoutMs: 30000, maxTokens: 1200, tier: "high-accuracy" },
};

function routeModelForTask(task = "tutoring", budgetRemainingPct = 100) {
  const budget = Number(budgetRemainingPct);
  if (Number.isFinite(budget) && budget <= 0) {
    return { available: false, reason: "AI budget exhausted — using offline deterministic fallback.", model: null };
  }
  const entry = MODEL_ROUTING_TABLE[task] || MODEL_ROUTING_TABLE.tutoring;
  if (Number.isFinite(budget) && budget < 20 && entry.tier === "high-accuracy") {
    return {
      available: true,
      model: MODEL_ROUTING_TABLE.summarising.primary,
      fallbacks: MODEL_ROUTING_TABLE.summarising.fallbacks,
      timeoutMs: MODEL_ROUTING_TABLE.summarising.timeoutMs,
      maxTokens: MODEL_ROUTING_TABLE.summarising.maxTokens,
      downgradedForBudget: true,
    };
  }
  return { available: true, model: entry.primary, ...entry, downgradedForBudget: false };
}

// F139: Structured Output Hardening (strict parse + 1 repair attempt + counters)
const structuredStats = { total: 0, repaired: 0, failed: 0 };

function repairJsonString(raw = "") {
  return String(raw || "")
    .replace(/```json\s*/gi, "")
    .replace(/```/g, "")
    .replace(/,\s*([}\]])/g, "$1")
    .trim();
}

function parseAndValidateStructuredJson(rawText = "", requiredKeys = [], defaults = {}) {
  structuredStats.total += 1;
  let parsed = null;
  try {
    parsed = JSON.parse(String(rawText || ""));
  } catch {
    try {
      parsed = JSON.parse(repairJsonString(rawText));
      structuredStats.repaired += 1;
    } catch {
      structuredStats.failed += 1;
      return { valid: false, repaired: false, data: { ...defaults }, error: "Invalid JSON after single repair attempt" };
    }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    structuredStats.failed += 1;
    return { valid: false, repaired: false, data: { ...defaults }, error: "Expected JSON object" };
  }
  const missing = (requiredKeys || []).filter((k) => !(k in parsed));
  if (missing.length > 0) {
    return {
      valid: false,
      repaired: false,
      data: { ...defaults, ...parsed },
      error: `Missing required keys: ${missing.join(", ")}`,
    };
  }
  return { valid: true, repaired: false, data: parsed, error: null };
}

function getStructuredOutputStats() {
  return { ...structuredStats };
}

// F144: Prompt & Context Budgeting (never cuts inside ``` code blocks)
function estimateTokens(text = "") {
  return Math.ceil(String(text || "").length / 4);
}

function budgetContextPieces(pieces = [], maxTokens = 1000) {
  const sorted = [...(pieces || [])].sort((a, b) => (b.priority || 0) - (a.priority || 0));
  const kept = [];
  let used = 0;
  for (const p of sorted) {
    const text = String(p.text || "");
    const tok = estimateTokens(text);
    if (used + tok <= maxTokens) {
      kept.push({ ...p, tokens: tok });
      used += tok;
    } else if (!text.includes("```") && maxTokens - used >= 25) {
      const charBudget = (maxTokens - used) * 4;
      kept.push({ ...p, text: `${text.slice(0, charBudget)}...`, tokens: maxTokens - used, trimmed: true });
      used = maxTokens;
      break;
    }
  }
  return { kept, usedTokens: used, maxTokens };
}

// F137: Read-Only Assistant Tool Allow-List
const ALLOWED_ASSISTANT_TOOLS = new Set(["get_last_session", "list_missing_skills", "open_lesson"]);

function executeAllowedAssistantTool(toolName = "", args = {}) {
  const name = String(toolName || "").trim();
  if (!ALLOWED_ASSISTANT_TOOLS.has(name)) {
    return { ok: false, error: `Rejected unknown or disallowed tool: '${name}'` };
  }
  if (typeof args !== "object" || args === null || Array.isArray(args)) {
    return { ok: false, error: "Invalid tool arguments." };
  }
  if (name === "open_lesson") {
    const slug = String(args.slug || "").replace(/[^a-zA-Z0-9_-]/g, "");
    if (!slug) return { ok: false, error: "Missing valid lesson slug." };
    return { ok: true, tool: name, result: { path: `/dashboard/learning-lab?lesson=${slug}` } };
  }
  if (name === "list_missing_skills") {
    return { ok: true, tool: name, result: { source: "resume-and-jd", note: "Read-only skill summary ready." } };
  }
  return { ok: true, tool: name, result: { source: "latest-interview", note: "Read-only session summary ready." } };
}

// F174: FSRS-Style Spaced Scheduler & Interleaved Practice
const STUDY_TECHNIQUE_SOURCES = [
  "Cepeda et al. (2006) — Distributed practice in verbal recall tasks",
  "Rohrer & Taylor (2007) — The shuffling of mathematics problems improves learning",
];

function scheduleFsrsNext({ stabilityDays = 1, difficulty = 5 } = {}, rating = "good") {
  const mult = rating === "again" ? 0.5 : rating === "hard" ? 1.2 : rating === "easy" ? 2.5 : 1.8;
  const nextStability = Math.max(0.5, Number((stabilityDays * mult).toFixed(2)));
  const intervalDays = rating === "again" ? 1 : Math.max(1, Math.round(nextStability));
  const nextDifficulty = Math.min(10, Math.max(1, Number((difficulty + (rating === "again" ? 1 : rating === "easy" ? -0.5 : 0)).toFixed(2))));
  return { intervalDays, stabilityDays: nextStability, difficulty: nextDifficulty, sources: STUDY_TECHNIQUE_SOURCES };
}

function interleaveTopics(items = [], maxConsecutive = 1) {
  const queues = new Map();
  for (const item of items) {
    const topic = String(item.topic || "general");
    if (!queues.has(topic)) queues.set(topic, []);
    queues.get(topic).push(item);
  }
  const result = [];
  let lastTopic = null;
  let streak = 0;
  while (result.length < items.length) {
    let pickedTopic = null;
    for (const [topic, list] of queues.entries()) {
      if (list.length === 0) continue;
      if (topic !== lastTopic || streak < maxConsecutive) {
        pickedTopic = topic;
        break;
      }
    }
    if (!pickedTopic) {
      for (const [topic, list] of queues.entries()) {
        if (list.length > 0) {
          pickedTopic = topic;
          break;
        }
      }
    }
    if (!pickedTopic) break;
    result.push(queues.get(pickedTopic).shift());
    streak = pickedTopic === lastTopic ? streak + 1 : 1;
    lastTopic = pickedTopic;
  }
  return result;
}

// F175: Confidence Calibration Training
function evaluateConfidenceCalibration(attempts = []) {
  const list = Array.isArray(attempts) ? attempts : [];
  if (list.length < 5) {
    return {
      sufficientData: false,
      sampleSize: list.length,
      message: `Need at least 5 confidence-rated answers for calibration (currently ${list.length}).`,
      buckets: {},
      verdict: "insufficient-data",
    };
  }
  const expectedMap = { low: 0.35, medium: 0.65, high: 0.9 };
  const buckets = { low: { count: 0, correct: 0, accuracy: 0 }, medium: { count: 0, correct: 0, accuracy: 0 }, high: { count: 0, correct: 0, accuracy: 0 } };
  let gapSum = 0;
  for (const a of list) {
    const conf = ["low", "medium", "high"].includes(a.confidence) ? a.confidence : "medium";
    buckets[conf].count += 1;
    if (a.correct) buckets[conf].correct += 1;
    gapSum += expectedMap[conf] - (a.correct ? 1 : 0);
  }
  for (const key of ["low", "medium", "high"]) {
    if (buckets[key].count > 0) {
      buckets[key].accuracy = Number((buckets[key].correct / buckets[key].count).toFixed(2));
    }
  }
  const avgGap = gapSum / list.length;
  const verdict = avgGap > 0.15 ? "overconfident" : avgGap < -0.15 ? "underconfident" : "well-calibrated";
  return { sufficientData: true, sampleSize: list.length, buckets, verdict };
}

module.exports = {
  MODEL_ROUTING_TABLE,
  routeModelForTask,
  parseAndValidateStructuredJson,
  getStructuredOutputStats,
  estimateTokens,
  budgetContextPieces,
  executeAllowedAssistantTool,
  scheduleFsrsNext,
  interleaveTopics,
  evaluateConfidenceCalibration,
};

// F140: LLM-as-Judge Calibration (agreement rate & MAE)
function evaluateJudgeCalibration(labeledSamples = []) {
  const list = Array.isArray(labeledSamples) ? labeledSamples : [];
  if (list.length === 0) return { count: 0, agreementRate: 0, mae: 0 };
  let agree = 0;
  let absErr = 0;
  for (const s of list) {
    const human = Number(s.humanScore) || 0;
    const ai = Number(s.aiScore) || 0;
    if (Math.abs(human - ai) <= 1) agree += 1;
    absErr += Math.abs(human - ai);
  }
  return {
    count: list.length,
    agreementRate: Number((agree / list.length).toFixed(2)),
    mae: Number((absErr / list.length).toFixed(2)),
  };
}

// F141: RAG Retrieval Evaluation (Recall@k & MRR)
function evaluateRetrievalMetrics(goldPairs = [], k = 5) {
  if (!Array.isArray(goldPairs) || goldPairs.length === 0) {
    return { count: 0, recallAtK: 0, mrr: 0 };
  }
  let hits = 0;
  let rrSum = 0;
  for (const pair of goldPairs) {
    const topK = (pair.retrievedIds || []).slice(0, k).map(String);
    const expected = String(pair.expectedId || "");
    const idx = topK.indexOf(expected);
    if (idx !== -1) {
      hits += 1;
      rrSum += 1 / (idx + 1);
    }
  }
  return {
    count: goldPairs.length,
    recallAtK: Number((hits / goldPairs.length).toFixed(2)),
    mrr: Number((rrSum / goldPairs.length).toFixed(3)),
  };
}

// F146: Append-Only Domain Event Log & Replay
const domainEventLog = [];
function recordDomainEvent(type, userId, payload = {}) {
  const ev = {
    id: `evt-${domainEventLog.length + 1}`,
    type: String(type),
    userId: String(userId),
    payload,
    createdAt: new Date().toISOString(),
  };
  domainEventLog.push(ev);
  return ev;
}

function replayDomainEvents(events = [], userId = null) {
  const summary = { sessionsFinished: 0, lessonsCompleted: 0, resumesAnalysed: 0 };
  for (const ev of events) {
    if (userId && String(ev.userId) !== String(userId)) continue;
    if (ev.type === "SessionFinished") summary.sessionsFinished += 1;
    if (ev.type === "LessonCompleted") summary.lessonsCompleted += 1;
    if (ev.type === "ResumeAnalysed") summary.resumesAnalysed += 1;
  }
  return summary;
}

// F149 & F151: Skill Knowledge Graph & Content-Based Recommendations (no cross-user data)
const DEFAULT_SKILL_GRAPH = {
  html: ["css", "javascript"],
  css: ["tailwind"],
  javascript: ["typescript", "react", "node.js"],
  sql: ["postgresql", "indexing"],
  "node.js": ["express", "rest-api"],
  postgresql: ["indexing"],
};

function findShortestSkillPath(graph = DEFAULT_SKILL_GRAPH, start = "", target = "") {
  const s = String(start).toLowerCase();
  const t = String(target).toLowerCase();
  if (!s || !t) return null;
  if (s === t) return [s];
  const queue = [[s]];
  const visited = new Set([s]);
  while (queue.length > 0) {
    const path = queue.shift();
    const node = path[path.length - 1];
    for (const next of graph[node] || []) {
      const n = String(next).toLowerCase();
      if (n === t) return [...path, n];
      if (!visited.has(n)) {
        visited.add(n);
        queue.push([...path, n]);
      }
    }
  }
  return null;
}

function recommendNextLessons(weakSkills = [], graph = DEFAULT_SKILL_GRAPH) {
  const recs = [];
  for (const skill of (weakSkills || []).slice(0, 5)) {
    const key = String(skill).toLowerCase();
    const unlocks = graph[key] || [];
    recs.push({
      skill: key,
      reason: `Recommended because your own history flagged '${key}' for review.`,
      nextTopics: unlocks.length ? unlocks : [key],
    });
  }
  return recs;
}

// F163: Privacy-Friendly Web Vitals Aggregator (no userId or IP stored)
const webVitalsBuffer = [];
function recordWebVital({ name, value }) {
  const metricName = String(name || "").toUpperCase();
  const num = Number(value);
  if (!["LCP", "INP", "CLS"].includes(metricName) || !Number.isFinite(num) || num < 0) {
    return false;
  }
  webVitalsBuffer.push({ name: metricName, value: num });
  if (webVitalsBuffer.length > 500) webVitalsBuffer.shift();
  return true;
}

function getWebVitalsSummary() {
  const out = {};
  for (const metric of ["LCP", "INP", "CLS"]) {
    const vals = webVitalsBuffer.filter((m) => m.name === metric).map((m) => m.value).sort((a, b) => a - b);
    if (vals.length === 0) {
      out[metric] = { count: 0, p75: 0 };
    } else {
      const idx = Math.min(vals.length - 1, Math.floor(vals.length * 0.75));
      out[metric] = { count: vals.length, p75: Number(vals[idx].toFixed(3)) };
    }
  }
  return out;
}

module.exports.evaluateJudgeCalibration = evaluateJudgeCalibration;
module.exports.evaluateRetrievalMetrics = evaluateRetrievalMetrics;
module.exports.recordDomainEvent = recordDomainEvent;
module.exports.replayDomainEvents = replayDomainEvents;
module.exports.DEFAULT_SKILL_GRAPH = DEFAULT_SKILL_GRAPH;
module.exports.findShortestSkillPath = findShortestSkillPath;
module.exports.recommendNextLessons = recommendNextLessons;
module.exports.recordWebVital = recordWebVital;
module.exports.getWebVitalsSummary = getWebVitalsSummary;
module.exports.domainEventLog = domainEventLog;

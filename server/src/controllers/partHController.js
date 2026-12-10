const {
  MODEL_ROUTING_TABLE,
  routeModelForTask,
  getStructuredOutputStats,
  executeAllowedAssistantTool,
  scheduleFsrsNext,
  evaluateConfidenceCalibration,
} = require("../services/partHService");

exports.getModelRouting = async (req, res) => {
  const task = String(req.query?.task || "tutoring");
  const budget = req.query?.budget !== undefined ? Number(req.query.budget) : 100;
  return res.status(200).json({
    success: true,
    route: routeModelForTask(task, budget),
    table: MODEL_ROUTING_TABLE,
    structuredStats: getStructuredOutputStats(),
  });
};

exports.runAssistantTool = async (req, res) => {
  const out = executeAllowedAssistantTool(req.body?.toolName, req.body?.args || {});
  if (!out.ok) return res.status(400).json({ success: false, message: out.error });
  return res.status(200).json({ success: true, ...out });
};

exports.fsrsSchedule = async (req, res) => {
  const out = scheduleFsrsNext(req.body?.cardState || {}, req.body?.rating || "good");
  return res.status(200).json({ success: true, ...out });
};

exports.confidenceCalibration = async (req, res) => {
  const out = evaluateConfidenceCalibration(req.body?.attempts || []);
  return res.status(200).json({ success: true, ...out });
};

// F136: Streaming SSE token demo with Abort/disconnect support
exports.streamTutorSse = async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const tokens = [
    "Streaming", "tutor", "tip:", "Always", "clarify", "constraints,",
    "explain", "time/space", "trade-offs,", "and", "verify", "edge", "cases.",
  ];
  let idx = 0;
  let closed = false;

  req.on("close", () => {
    closed = true;
  });

  const timer = setInterval(() => {
    if (closed || idx >= tokens.length) {
      clearInterval(timer);
      if (!closed) {
        res.write(`event: done\ndata: ${JSON.stringify({ complete: true })}\n\n`);
        res.end();
      }
      return;
    }
    res.write(`data: ${JSON.stringify({ token: tokens[idx++] })}\n\n`);
  }, 60);
};

const {
  evaluateJudgeCalibration,
  evaluateRetrievalMetrics,
  recordDomainEvent,
  replayDomainEvents,
  domainEventLog,
  findShortestSkillPath,
  DEFAULT_SKILL_GRAPH,
  recommendNextLessons,
  recordWebVital,
  getWebVitalsSummary,
} = require("../services/partHService");

exports.judgeCalibration = async (req, res) => {
  return res.status(200).json({ success: true, ...evaluateJudgeCalibration(req.body?.samples || []) });
};

exports.ragEval = async (req, res) => {
  return res.status(200).json({ success: true, ...evaluateRetrievalMetrics(req.body?.goldPairs || [], Number(req.body?.k) || 5) });
};

exports.getDomainEvents = async (req, res) => {
  const userId = String(req.user._id);
  const userEvents = domainEventLog.filter((e) => e.userId === userId).slice(-30);
  return res.status(200).json({
    success: true,
    events: userEvents,
    replaySummary: replayDomainEvents(domainEventLog, userId),
  });
};

exports.appendDomainEvent = async (req, res) => {
  const type = String(req.body?.type || "LessonCompleted");
  const ev = recordDomainEvent(type, req.user._id, req.body?.payload || {});
  return res.status(201).json({ success: true, event: ev });
};

exports.skillPath = async (req, res) => {
  const start = String(req.body?.start || "javascript");
  const target = String(req.body?.target || "react");
  const path = findShortestSkillPath(DEFAULT_SKILL_GRAPH, start, target);
  return res.status(200).json({ success: true, start, target, path });
};

exports.contentRecommendations = async (req, res) => {
  const weakSkills = Array.isArray(req.body?.weakSkills) ? req.body.weakSkills : ["sql", "javascript"];
  return res.status(200).json({ success: true, recommendations: recommendNextLessons(weakSkills) });
};

exports.collectWebVital = async (req, res) => {
  const ok = recordWebVital(req.body || {});
  if (!ok) return res.status(400).json({ success: false, message: "Invalid web vital metric." });
  return res.status(201).json({ success: true });
};

exports.webVitalsSummary = async (_req, res) => {
  return res.status(200).json({ success: true, summary: getWebVitalsSummary() });
};

const {
  enqueueOutboxEvent,
  processOutboxBatch,
  getOutboxSnapshot,
  computeNdcgAtK,
  recordRequestTrace,
  getTraceTimeline,
  computeSloReport,
} = require("../services/partHOpsService");

exports.outboxEnqueue = async (req, res) => {
  const key = String(req.body?.idempotencyKey || `k-${Date.now()}`);
  const out = enqueueOutboxEvent(key, req.body?.type || "notification", req.body?.payload || {});
  return res.status(out.enqueued ? 201 : 200).json({ success: true, ...out, items: getOutboxSnapshot() });
};

exports.outboxProcess = async (_req, res) => {
  const stats = processOutboxBatch();
  return res.status(200).json({ success: true, ...stats, items: getOutboxSnapshot() });
};

exports.ndcgEval = async (req, res) => {
  const relevances = Array.isArray(req.body?.relevances) ? req.body.relevances : [3, 2, 0, 1];
  const score = computeNdcgAtK(relevances, Number(req.body?.k) || 10);
  return res.status(200).json({ success: true, ndcgAtK: score });
};

exports.traceAndSlo = async (req, res) => {
  const reqId = req.requestId || "req-demo";
  recordRequestTrace(reqId, "api_handler", 12, true);
  return res.status(200).json({
    success: true,
    requestId: reqId,
    timeline: getTraceTimeline(reqId),
    slo: computeSloReport(99.0),
  });
};

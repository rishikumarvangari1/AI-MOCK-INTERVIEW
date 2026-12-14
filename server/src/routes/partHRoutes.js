const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getModelRouting,
  runAssistantTool,
  fsrsSchedule,
  confidenceCalibration,
  streamTutorSse,
  judgeCalibration,
  ragEval,
  getDomainEvents,
  appendDomainEvent,
  skillPath,
  contentRecommendations,
  collectWebVital,
  webVitalsSummary,
  outboxEnqueue,
  outboxProcess,
  ndcgEval,
  traceAndSlo,
} = require("../controllers/partHController");

router.get("/routing", authMiddleware, getModelRouting);
router.post("/assistant-tool", authMiddleware, runAssistantTool);
router.post("/fsrs-schedule", authMiddleware, fsrsSchedule);
router.post("/calibration", authMiddleware, confidenceCalibration);
router.get("/stream-tutor", authMiddleware, streamTutorSse);
router.post("/judge-calibration", authMiddleware, judgeCalibration);
router.post("/rag-eval", authMiddleware, ragEval);
router.get("/events", authMiddleware, getDomainEvents);
router.post("/events", authMiddleware, appendDomainEvent);
router.post("/skill-path", authMiddleware, skillPath);
router.post("/recommendations", authMiddleware, contentRecommendations);
router.post("/web-vitals", collectWebVital);
router.get("/web-vitals/summary", authMiddleware, webVitalsSummary);
router.post("/outbox/enqueue", authMiddleware, outboxEnqueue);
router.post("/outbox/process", authMiddleware, outboxProcess);
router.post("/ndcg", authMiddleware, ndcgEval);
router.get("/slo-trace", authMiddleware, traceAndSlo);

module.exports = router;

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const apiKeyAuthMiddleware = require("../middleware/apiKeyAuthMiddleware");
const {
  atsSimulate,
  tailorWorkshop,
  getJourneyTimeline,
  createJournalEntry,
  getAiUsage,
  kbIndex,
  kbStatus,
  kbAsk,
  kbDelete,
  generatePortfolio,
  exportLatex,
  sandboxList,
  sandboxCreate,
  createApiKey,
  listApiKeys,
  revokeApiKey,
  readOnlyExport,
  validateWebhook,
  createIcsToken,
  revokeIcsToken,
  serveIcsFeed,
  qualityCheck,
  exportDocx,
} = require("../controllers/partFController");

router.post("/ats-simulate", authMiddleware, atsSimulate);
router.post("/tailor-workshop", authMiddleware, tailorWorkshop);
router.get("/timeline", authMiddleware, getJourneyTimeline);
router.post("/journal", authMiddleware, createJournalEntry);
router.get("/ai-usage", authMiddleware, getAiUsage);

router.post("/kb/index", authMiddleware, kbIndex);
router.get("/kb/status", authMiddleware, kbStatus);
router.post("/kb/ask", authMiddleware, kbAsk);
router.delete("/kb", authMiddleware, kbDelete);

router.post("/portfolio/generate", authMiddleware, generatePortfolio);
router.post("/resume/latex", authMiddleware, exportLatex);
router.post("/resume/docx", authMiddleware, exportDocx);

router.get("/sandbox/items", authMiddleware, sandboxList);
router.post("/sandbox/items", authMiddleware, sandboxCreate);

router.post("/api-keys", authMiddleware, createApiKey);
router.get("/api-keys", authMiddleware, listApiKeys);
router.delete("/api-keys/:id", authMiddleware, revokeApiKey);
router.get(
  "/export",
  (req, res, next) =>
    req.headers["x-api-key"]
      ? apiKeyAuthMiddleware(req, res, next)
      : authMiddleware(req, res, next),
  readOnlyExport
);

router.post("/webhooks/validate", authMiddleware, validateWebhook);

router.post("/calendar/token", authMiddleware, createIcsToken);
router.delete("/calendar/token", authMiddleware, revokeIcsToken);
router.get("/calendar/:token", serveIcsFeed);

router.post("/quality-check", authMiddleware, qualityCheck);

module.exports = router;

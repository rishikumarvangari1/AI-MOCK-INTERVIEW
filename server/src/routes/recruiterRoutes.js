const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");
const {
  startRecruiterSession,
  submitRecruiterAnswer,
  completeRecruiterSession,
  listRecruiterHistory,
  getRecruiterSession,
} = require("../controllers/recruiterController");

router.use(authMiddleware);

router.post("/start", startRecruiterSession);
router.get("/history", listRecruiterHistory);
router.get("/:sessionId", validateObjectId("sessionId"), getRecruiterSession);
router.post("/:sessionId/answer", validateObjectId("sessionId"), submitRecruiterAnswer);
router.post("/:sessionId/complete", validateObjectId("sessionId"), completeRecruiterSession);

module.exports = router;

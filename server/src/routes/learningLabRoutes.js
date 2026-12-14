const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getLanguages,
  getLanguageDetail,
  markLessonComplete,
  askTutor,
  evaluateExcelFormula,
} = require("../controllers/learningLabController");

router.get("/languages", authMiddleware, getLanguages);
router.get("/languages/:languageId", authMiddleware, getLanguageDetail);
router.post("/progress", authMiddleware, markLessonComplete);
router.post("/tutor", authMiddleware, askTutor);
router.post("/excel/check", authMiddleware, evaluateExcelFormula);

module.exports = router;

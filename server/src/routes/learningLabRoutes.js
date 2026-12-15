const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getLanguages,
  getLanguageDetail,
  markLessonComplete,
  getDomainCurricula,
  getDomainCurriculumDetail,
  markDomainModuleComplete,
  submitAssessment,
  getPracticalLabs,
  getPracticalLabDetail,
  validatePracticalLabSubmission,
  askTutor,
  evaluateExcelFormula,
} = require("../controllers/learningLabController");

router.get("/languages", authMiddleware, getLanguages);
router.get("/languages/:languageId", authMiddleware, getLanguageDetail);
router.post("/progress", authMiddleware, markLessonComplete);
router.get("/domains", authMiddleware, getDomainCurricula);
router.get("/domains/:domainId", authMiddleware, getDomainCurriculumDetail);
router.post("/domains/progress", authMiddleware, markDomainModuleComplete);
router.post("/assess", authMiddleware, submitAssessment);
router.get("/labs", authMiddleware, getPracticalLabs);
router.get("/labs/:labId", authMiddleware, getPracticalLabDetail);
router.post("/labs/:labId/validate", authMiddleware, validatePracticalLabSubmission);
router.post("/tutor", authMiddleware, askTutor);
router.post("/excel/check", authMiddleware, evaluateExcelFormula);

module.exports = router;

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  projectDeepDive,
  vivaPack,
  gdTopics,
  gdTurn,
  introBuilder,
  roundTemplates,
  revisionSheets,
  teachBackCheck,
  emailParse,
  dailyLogCreate,
  dailyLogList,
  portabilityExport,
  getCases,
  getEnglishLab,
  listExperienceLog,
  createExperienceLog,
  dailyQuestion,
  careerPaths,
  performanceInsights,
  githubProfileSync,
} = require("../controllers/partGController");

router.post("/project-deep-dive", authMiddleware, projectDeepDive);
router.post("/viva-pack", authMiddleware, vivaPack);
router.get("/gd/topics", authMiddleware, gdTopics);
router.post("/gd/turn", authMiddleware, gdTurn);
router.post("/intro-builder", authMiddleware, introBuilder);
router.get("/round-templates", authMiddleware, roundTemplates);
router.get("/revision-sheets", authMiddleware, revisionSheets);
router.post("/teach-back", authMiddleware, teachBackCheck);
router.post("/email-parse", authMiddleware, emailParse);
router.get("/daily-logs", authMiddleware, dailyLogList);
router.post("/daily-logs", authMiddleware, dailyLogCreate);
router.get("/portability-export", authMiddleware, portabilityExport);
router.get("/cases", authMiddleware, getCases);
router.get("/english-lab", authMiddleware, getEnglishLab);
router.get("/experience-log", authMiddleware, listExperienceLog);
router.post("/experience-log", authMiddleware, createExperienceLog);
router.get("/daily-question", authMiddleware, dailyQuestion);
router.get("/career-paths", authMiddleware, careerPaths);
router.get("/performance-insights", authMiddleware, performanceInsights);
router.get("/github-sync", authMiddleware, githubProfileSync);

module.exports = router;

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");
const {
  getOnboarding,
  saveOnboarding,
  completeOnboarding,
  startDiagnostic,
  finishDiagnostic,
  coachAnswer,
  voiceAnalyze,
  generateCoverLetter,
  getMyPublicProfile,
  updateMyPublicProfile,
  getPublicProfileBySlug,
  listNotes,
  createNote,
  updateNote,
  deleteNote,
} = require("../controllers/partDController");

router.get("/onboarding", authMiddleware, getOnboarding);
router.put("/onboarding", authMiddleware, saveOnboarding);
router.post("/onboarding/complete", authMiddleware, completeOnboarding);

router.post("/diagnostics/start", authMiddleware, startDiagnostic);
router.post("/diagnostics/:id/finish", authMiddleware, validateObjectId("id"), finishDiagnostic);

router.post("/coach", authMiddleware, coachAnswer);
router.post("/voice-analyze", authMiddleware, voiceAnalyze);
router.post("/cover-letter", authMiddleware, generateCoverLetter);

router.get("/public-profile", authMiddleware, getMyPublicProfile);
router.put("/public-profile", authMiddleware, updateMyPublicProfile);
router.get("/p/:slug", getPublicProfileBySlug);

router.get("/notes", authMiddleware, listNotes);
router.post("/notes", authMiddleware, createNote);
router.patch("/notes/:id", authMiddleware, validateObjectId("id"), updateNote);
router.delete("/notes/:id", authMiddleware, validateObjectId("id"), deleteNote);

module.exports = router;

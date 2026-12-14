const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");
const {
  listBookmarks,
  addBookmark,
  deleteBookmark,
  listCompanyPreps,
  createCompanyPrep,
  listSystemDesign,
  submitSystemDesign,
  listStudyTasks,
  createStudyTask,
  updateStudyTask,
  deleteStudyTask,
  getAchievements,
  submitFeedback,
  listFlashcards,
  createFlashcard,
  reviewFlashcard,
  deleteFlashcard,
  reviewGitHubRepo,
} = require("../controllers/workspaceFeaturesController");

router.get("/bookmarks", authMiddleware, listBookmarks);
router.post("/bookmarks", authMiddleware, addBookmark);
router.delete("/bookmarks/:id", authMiddleware, validateObjectId("id"), deleteBookmark);

router.get("/company-prep", authMiddleware, listCompanyPreps);
router.post("/company-prep", authMiddleware, createCompanyPrep);

router.get("/system-design", authMiddleware, listSystemDesign);
router.post("/system-design", authMiddleware, submitSystemDesign);

router.get("/study-plan", authMiddleware, listStudyTasks);
router.post("/study-plan", authMiddleware, createStudyTask);
router.patch("/study-plan/:id", authMiddleware, validateObjectId("id"), updateStudyTask);
router.delete("/study-plan/:id", authMiddleware, validateObjectId("id"), deleteStudyTask);

router.get("/achievements", authMiddleware, getAchievements);
router.post("/feedback", authMiddleware, submitFeedback);

router.get("/flashcards", authMiddleware, listFlashcards);
router.post("/flashcards", authMiddleware, createFlashcard);
router.post("/flashcards/:id/review", authMiddleware, validateObjectId("id"), reviewFlashcard);
router.delete("/flashcards/:id", authMiddleware, validateObjectId("id"), deleteFlashcard);

router.post("/github-review", authMiddleware, reviewGitHubRepo);

module.exports = router;

const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");
const {
  matchJd,
  listStories,
  createStory,
  deleteStory,
  compareOffers,
  getMastery,
  listMistakes,
  addMistake,
  practiceMistake,
  deleteMistake,
  listContacts,
  createContact,
  deleteContact,
  listCertifications,
  createCertification,
  deleteCertification,
  submitContentFeedback,
  getResources,
  getTemplates,
} = require("../controllers/partEController");

router.post("/match", authMiddleware, matchJd);

router.get("/stories", authMiddleware, listStories);
router.post("/stories", authMiddleware, createStory);
router.delete("/stories/:id", authMiddleware, validateObjectId("id"), deleteStory);

router.post("/offer-compare", authMiddleware, compareOffers);
router.get("/mastery", authMiddleware, getMastery);

router.get("/mistakes", authMiddleware, listMistakes);
router.post("/mistakes", authMiddleware, addMistake);
router.patch("/mistakes/:id/practice", authMiddleware, validateObjectId("id"), practiceMistake);
router.delete("/mistakes/:id", authMiddleware, validateObjectId("id"), deleteMistake);

router.get("/contacts", authMiddleware, listContacts);
router.post("/contacts", authMiddleware, createContact);
router.delete("/contacts/:id", authMiddleware, validateObjectId("id"), deleteContact);

router.get("/certifications", authMiddleware, listCertifications);
router.post("/certifications", authMiddleware, createCertification);
router.delete("/certifications/:id", authMiddleware, validateObjectId("id"), deleteCertification);

router.post("/feedback", authMiddleware, submitContentFeedback);
router.get("/resources", authMiddleware, getResources);
router.get("/templates", authMiddleware, getTemplates);

module.exports = router;

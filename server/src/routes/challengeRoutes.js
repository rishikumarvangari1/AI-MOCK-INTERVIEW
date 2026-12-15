const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");
const {
  createChallenge,
  listChallenges,
  joinChallenge,
  submitChallenge,
  getChallengeById,
  getLeaderboard,
} = require("../controllers/challengeController");

router.use(authMiddleware);

router.get("/leaderboard", getLeaderboard);
router.get("/", listChallenges);
router.post("/", createChallenge);
router.get("/:challengeId", validateObjectId("challengeId"), getChallengeById);
router.post("/:challengeId/join", validateObjectId("challengeId"), joinChallenge);
router.post("/:challengeId/submit", validateObjectId("challengeId"), submitChallenge);

module.exports = router;

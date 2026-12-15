const crypto = require("node:crypto");
const PeerChallenge = require("../models/PeerChallenge");
const User = require("../models/User");
const { resolveDomain } = require("../config/domains");
const { getFallbackQuestions } = require("../config/questionBank");
const logger = require("../utils/logger");

function scoreChallengeAnswers(questions, answers) {
  if (!Array.isArray(questions) || questions.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i];
    const ans = typeof answers[i] === "string" ? answers[i].trim() : "";
    if (!ans) continue;
    const words = ans.split(/\s+/).filter(Boolean).length;
    const lower = ans.toLowerCase();
    const concepts = Array.isArray(q.expectedConcepts) ? q.expectedConcepts : [];
    const matched = concepts.filter((c) => lower.includes(String(c).toLowerCase())).length;
    const conceptRatio = concepts.length > 0 ? matched / concepts.length : words >= 15 ? 0.7 : 0.4;
    const lengthScore = Math.min(40, words * 2);
    const questionScore = Math.min(100, Math.round(lengthScore + conceptRatio * 60));
    total += questionScore;
  }
  return Math.round(total / questions.length);
}

function sanitizeChallengeForUser(doc, currentUserId) {
  const uid = String(currentUserId);
  const participants = (doc.participants || []).map((p) => {
    const isSelf = String(p.userId) === uid;
    return {
      userId: String(p.userId),
      name: p.name,
      status: p.status,
      score: p.status === "submitted" ? p.score : null,
      rank: p.status === "submitted" ? p.rank : null,
      timeSpentSeconds: p.status === "submitted" ? p.timeSpentSeconds : null,
      joinedAt: p.joinedAt,
      submittedAt: p.submittedAt,
      ...(isSelf ? { answers: p.answers } : {}),
    };
  });

  return {
    id: String(doc._id),
    creatorId: String(doc.creatorId),
    title: doc.title,
    domainId: doc.domainId,
    difficulty: doc.difficulty,
    questionCount: doc.questionCount,
    timeLimitSeconds: doc.timeLimitSeconds,
    visibility: doc.visibility,
    inviteCode: doc.inviteCode,
    status: doc.status,
    questions: doc.questions,
    participants,
    createdAt: doc.createdAt,
  };
}

exports.createChallenge = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("name").lean();
    if (!user) {
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND", message: "User not found." });
    }

    const domain = resolveDomain(req.body?.domainId || "python") || resolveDomain("python");
    const difficulty = ["beginner", "intermediate", "advanced"].includes(req.body?.difficulty)
      ? req.body.difficulty
      : "intermediate";
    const questionCount = Math.min(10, Math.max(1, Number.parseInt(req.body?.questionCount, 10) || 3));
    const timeLimitSeconds = Math.min(3600, Math.max(60, Number.parseInt(req.body?.timeLimitSeconds, 10) || 600));
    const visibility = req.body?.visibility === "invite" ? "invite" : "open";
    const title =
      typeof req.body?.title === "string" && req.body.title.trim()
        ? req.body.title.trim().slice(0, 140)
        : `${domain.title} Peer Challenge`;

    const bank = getFallbackQuestions(domain.id, difficulty).slice(0, questionCount);
    const questions = bank.map((q, idx) => ({
      id: idx + 1,
      text: q.text,
      topic: q.topic || domain.title,
      expectedConcepts: Array.isArray(q.expectedConcepts) ? q.expectedConcepts : [],
    }));

    const inviteCode = crypto.randomBytes(4).toString("hex").toUpperCase();
    const challenge = await PeerChallenge.create({
      creatorId: userId,
      title,
      domainId: domain.id,
      difficulty,
      questionCount: questions.length,
      timeLimitSeconds,
      visibility,
      inviteCode,
      status: "open",
      questions,
      participants: [{ userId, name: user.name, status: "joined" }],
    });

    return res.status(201).json({
      success: true,
      challenge: sanitizeChallengeForUser(challenge, userId),
    });
  } catch (error) {
    logger.error("challenge_create_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "CHALLENGE_CREATE_FAILED",
      message: "Unable to create peer challenge.",
    });
  }
};

exports.listChallenges = async (req, res) => {
  try {
    const userId = req.user.id;
    const filter = {
      $or: [{ "participants.userId": userId }, { visibility: "open" }],
    };
    if (typeof req.query?.domainId === "string" && req.query.domainId.trim()) {
      filter.domainId = req.query.domainId.trim();
    }
    if (["beginner", "intermediate", "advanced"].includes(req.query?.difficulty)) {
      filter.difficulty = req.query.difficulty;
    }
    if (["open", "active", "completed"].includes(req.query?.status)) {
      filter.status = req.query.status;
    }

    const docs = await PeerChallenge.find(filter)
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return res.status(200).json({
      success: true,
      challenges: docs.map((d) => sanitizeChallengeForUser(d, userId)),
    });
  } catch (error) {
    logger.error("challenge_list_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "CHALLENGE_LIST_FAILED",
      message: "Unable to list challenges.",
    });
  }
};

exports.joinChallenge = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("name").lean();
    if (!user) {
      return res.status(404).json({ success: false, code: "USER_NOT_FOUND", message: "User not found." });
    }

    const challenge = await PeerChallenge.findById(req.params.challengeId);
    if (!challenge) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Challenge not found." });
    }

    if (challenge.visibility === "invite") {
      const providedCode = String(req.body?.inviteCode || "").trim().toUpperCase();
      const alreadyParticipant = challenge.participants.some((p) => String(p.userId) === String(userId));
      if (!alreadyParticipant && providedCode !== challenge.inviteCode) {
        return res.status(403).json({
          success: false,
          code: "INVALID_INVITE_CODE",
          message: "Valid invite code is required to join this private challenge.",
        });
      }
    }

    const existing = challenge.participants.find((p) => String(p.userId) === String(userId));
    if (!existing) {
      challenge.participants.push({ userId, name: user.name, status: "joined" });
      if (challenge.status === "open") {
        challenge.status = "active";
      }
      await challenge.save();
    }

    return res.status(200).json({
      success: true,
      challenge: sanitizeChallengeForUser(challenge, userId),
    });
  } catch (error) {
    logger.error("challenge_join_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "CHALLENGE_JOIN_FAILED",
      message: "Unable to join challenge.",
    });
  }
};

exports.submitChallenge = async (req, res) => {
  try {
    const userId = req.user.id;
    const challenge = await PeerChallenge.findById(req.params.challengeId);
    if (!challenge) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Challenge not found." });
    }

    const participant = challenge.participants.find((p) => String(p.userId) === String(userId));
    if (!participant) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "Join this challenge before submitting answers.",
      });
    }
    if (participant.status === "submitted") {
      return res.status(409).json({
        success: false,
        code: "DUPLICATE_SUBMISSION",
        message: "You have already submitted answers for this challenge.",
      });
    }

    const answers = Array.isArray(req.body?.answers)
      ? req.body.answers.map((a) => String(a || "").slice(0, 4000))
      : [];
    const timeSpentSeconds = Math.max(1, Number.parseInt(req.body?.timeSpentSeconds, 10) || 60);

    participant.answers = answers;
    participant.score = scoreChallengeAnswers(challenge.questions, answers);
    participant.timeSpentSeconds = timeSpentSeconds;
    participant.status = "submitted";
    participant.submittedAt = new Date();

    const submitted = challenge.participants
      .filter((p) => p.status === "submitted")
      .sort((a, b) => b.score - a.score || a.timeSpentSeconds - b.timeSpentSeconds);

    submitted.forEach((p, idx) => {
      p.rank = idx + 1;
    });

    if (challenge.participants.length >= 2 && submitted.length === challenge.participants.length) {
      challenge.status = "completed";
    }

    await challenge.save();

    return res.status(200).json({
      success: true,
      challenge: sanitizeChallengeForUser(challenge, userId),
    });
  } catch (error) {
    logger.error("challenge_submit_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "CHALLENGE_SUBMIT_FAILED",
      message: "Unable to submit challenge.",
    });
  }
};

exports.getChallengeById = async (req, res) => {
  try {
    const userId = req.user.id;
    const challenge = await PeerChallenge.findById(req.params.challengeId).lean();
    if (!challenge) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Challenge not found." });
    }

    const isParticipant = (challenge.participants || []).some((p) => String(p.userId) === String(userId));
    if (challenge.visibility === "invite" && !isParticipant) {
      return res.status(403).json({
        success: false,
        code: "FORBIDDEN",
        message: "You do not have access to this private challenge.",
      });
    }

    return res.status(200).json({
      success: true,
      challenge: sanitizeChallengeForUser(challenge, userId),
    });
  } catch (error) {
    logger.error("challenge_get_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "CHALLENGE_FETCH_FAILED",
      message: "Unable to load challenge.",
    });
  }
};

exports.getLeaderboard = async (_req, res) => {
  try {
    const docs = await PeerChallenge.find({ "participants.status": "submitted" })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const board = new Map();
    for (const c of docs) {
      for (const p of c.participants || []) {
        if (p.status !== "submitted") continue;
        const uid = String(p.userId);
        const entry = board.get(uid) || { userId: uid, name: p.name, totalScore: 0, challenges: 0, wins: 0 };
        entry.totalScore += Number(p.score) || 0;
        entry.challenges += 1;
        if (p.rank === 1) entry.wins += 1;
        board.set(uid, entry);
      }
    }

    const leaderboard = [...board.values()]
      .map((e) => ({
        ...e,
        averageScore: Math.round(e.totalScore / Math.max(1, e.challenges)),
      }))
      .sort(
        (a, b) =>
          b.wins - a.wins ||
          b.averageScore - a.averageScore ||
          b.challenges - a.challenges ||
          a.name.localeCompare(b.name)
      )
      .slice(0, 20);

    return res.status(200).json({
      success: true,
      rankingRules:
        "Ranked by verified wins, then average score, then completed challenges (asynchronous leaderboard, not live WebSocket).",
      leaderboard,
    });
  } catch (error) {
    logger.error("challenge_leaderboard_failed", { error });
    return res.status(500).json({
      success: false,
      code: "LEADERBOARD_FAILED",
      message: "Unable to load leaderboard.",
    });
  }
};

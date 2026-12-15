const RecruiterSession = require("../models/RecruiterSession");
const User = require("../models/User");
const Resume = require("../models/resume");
const { askAIJson, sanitizePromptInput } = require("../services/aiService");
const logger = require("../utils/logger");

const RECRUITER_STAGES = [
  "intro",
  "education",
  "experience",
  "projects",
  "behavioral",
  "career_goals",
  "salary_expectations",
];

function defaultQuestionForStage(stage, role, experienceTier) {
  const safeRole = role || "Software Engineer";
  switch (stage) {
    case "intro":
      return `Hi, I'm your Senior Technical Recruiter. To start our screening for ${safeRole}, could you walk me through your background and what interests you about this role?`;
    case "education":
      return "Tell me about your academic foundation, key coursework, and any certifications or projects that prepared you for this role.";
    case "experience":
      return experienceTier === "fresher"
        ? "What internships, hackathons, open-source contributions, or team initiatives have given you hands-on engineering exposure?"
        : "Walk me through your most impactful recent role, your core responsibilities, and measurable outcomes you delivered.";
    case "projects":
      return "Tell me about the most challenging project on your resume. What was your exact contribution, architecture decision, and how did you resolve blockers?";
    case "behavioral":
      return "Describe a time you disagreed with a teammate or faced a tight deadline. How did you communicate and reach a resolution?";
    case "career_goals":
      return `Where do you see your career growing over the next 2–3 years as a ${safeRole}, and what skills are you actively developing?`;
    case "salary_expectations":
      return "What are your compensation expectations, notice period or availability, and preferred work location?";
    default:
      return "Please share any additional highlights or questions you have for the hiring team.";
  }
}

function evaluateTurnDeterministically(answerText) {
  const clean = String(answerText || "").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const hasSpecifics = /\b(built|designed|implemented|led|improved|reduced|percent|%|team|project|degree|university|salary|ctc|lpa|notice)\b/i.test(clean);
  const commBase = Math.min(95, Math.max(25, 35 + words.length * 1.2 + (hasSpecifics ? 15 : 0)));
  const clarityBase = Math.min(95, Math.max(25, 30 + words.length * 1.1 + (/[.,;]/.test(clean) ? 12 : 0)));
  return {
    communicationScore: Math.round(commBase),
    clarityScore: Math.round(clarityBase),
    feedback:
      words.length < 12
        ? "Your response is quite brief. Add specific context, your personal role, and measurable outcomes."
        : "Clear recruiter response. Keep highlighting concrete examples and alignment with the target role.",
  };
}

exports.startRecruiterSession = async (req, res) => {
  try {
    const userId = req.user.id;
    const candidateRole =
      typeof req.body?.candidateRole === "string" && req.body.candidateRole.trim()
        ? req.body.candidateRole.trim().slice(0, 120)
        : "Software Developer";
    const experienceTier =
      req.body?.experienceTier === "experienced" ? "experienced" : "fresher";

    const [user, activeResume] = await Promise.all([
      User.findById(userId).select("name profile").lean().catch(() => null),
      Resume.findOne({ userId, isActive: true }).select("parsed.skills resumeText").lean().catch(() => null),
    ]);

    let firstQuestion = defaultQuestionForStage("intro", candidateRole, experienceTier);
    try {
      const profileHint = sanitizePromptInput(
        `${user?.profile?.education || ""} ${(activeResume?.parsed?.skills || []).slice(0, 8).join(", ")}`,
        500
      );
      const ai = await askAIJson(
        "You are a Senior Technical Recruiter conducting an HR screening. Return valid JSON: {\"question\": \"...\"}.",
        `Generate a warm, professional recruiter opening question for ${candidateRole} (${experienceTier}). Candidate context: ${profileHint || "Not provided"}.`,
        { maxTokens: 250, temperature: 0.4 }
      );
      if (ai && typeof ai.question === "string" && ai.question.trim()) {
        firstQuestion = ai.question.trim();
      }
    } catch {
      // Deterministic fallback question retained
    }

    const session = await RecruiterSession.create({
      userId,
      candidateRole,
      experienceTier,
      currentStageIndex: 0,
      turns: [{ stage: "intro", question: firstQuestion }],
      status: "active",
    });

    return res.status(201).json({
      success: true,
      session,
      currentStage: "intro",
      totalStages: RECRUITER_STAGES.length,
    });
  } catch (error) {
    logger.error("recruiter_start_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "RECRUITER_START_FAILED",
      message: "Unable to start recruiter simulation.",
    });
  }
};

exports.submitRecruiterAnswer = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const answer = typeof req.body?.answer === "string" ? req.body.answer.trim() : "";
    if (!answer) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Answer text is required.",
      });
    }

    const session = await RecruiterSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json({
        success: false,
        code: "NOT_FOUND",
        message: "Recruiter session not found.",
      });
    }
    if (session.status === "completed") {
      return res.status(400).json({
        success: false,
        code: "SESSION_COMPLETED",
        message: "Recruiter session is already completed.",
      });
    }

    const idx = session.currentStageIndex;
    const turn = session.turns[idx];
    if (!turn) {
      return res.status(400).json({
        success: false,
        code: "INVALID_STATE",
        message: "No active recruiter question found.",
      });
    }

    const nextIdx = idx + 1;
    let evalResult = evaluateTurnDeterministically(answer);
    let aiNextQuestion = null;
    const nextStage = nextIdx < RECRUITER_STAGES.length ? RECRUITER_STAGES[nextIdx] : null;

    try {
      const priorSummary = session.turns
        .slice(Math.max(0, idx - 2), idx + 1)
        .map((t) => `${t.stage}: Q="${t.question}" A="${t.answer || answer}"`)
        .join("\n");

      const aiEval = await askAIJson(
        "You are a Senior Technical Recruiter conducting an interactive multi-turn interview. Evaluate the candidate's answer AND if nextStage is provided, generate a concise contextual follow-up question referencing their previous response without claiming to detect hidden emotions. Return valid JSON: {\"communicationScore\":0-100,\"clarityScore\":0-100,\"feedback\":\"...\",\"improvedExample\":\"...\",\"nextQuestion\":\"...\"}.",
        `Role: ${session.candidateRole} (${session.experienceTier})\nCurrent stage: ${turn.stage}\nNext stage: ${nextStage || "closing"}\nRecent conversation:\n${sanitizePromptInput(priorSummary, 2500)}\nLatest answer: ${sanitizePromptInput(answer, 2000)}`,
        { maxTokens: 450, temperature: 0.3 }
      );
      if (aiEval && typeof aiEval.feedback === "string" && Number.isFinite(Number(aiEval.communicationScore))) {
        evalResult = {
          communicationScore: Math.max(0, Math.min(100, Math.round(Number(aiEval.communicationScore)))),
          clarityScore: Math.max(0, Math.min(100, Math.round(Number(aiEval.clarityScore || aiEval.communicationScore)))),
          feedback: aiEval.feedback.trim(),
          improvedExample:
            typeof aiEval.improvedExample === "string" ? aiEval.improvedExample.trim() : "",
        };
      }
      if (nextStage && typeof aiEval?.nextQuestion === "string" && aiEval.nextQuestion.trim()) {
        aiNextQuestion = aiEval.nextQuestion.trim();
      }
    } catch {
      // Deterministic evaluation and fallback question retained
    }

    turn.answer = answer;
    turn.feedback = evalResult.feedback;
    turn.communicationScore = evalResult.communicationScore;
    turn.clarityScore = evalResult.clarityScore;
    turn.answeredAt = new Date();

    let nextQuestion = null;
    if (nextIdx < RECRUITER_STAGES.length && nextStage) {
      nextQuestion =
        aiNextQuestion ||
        defaultQuestionForStage(nextStage, session.candidateRole, session.experienceTier);
      session.currentStageIndex = nextIdx;
      session.turns.push({ stage: nextStage, question: nextQuestion });
    }

    await session.save();

    return res.status(200).json({
      success: true,
      feedback: turn.feedback,
      improvedExample: evalResult.improvedExample || "",
      communicationScore: turn.communicationScore,
      clarityScore: turn.clarityScore,
      nextStage,
      nextQuestion,
      readyToComplete: nextIdx >= RECRUITER_STAGES.length,
      session,
    });
  } catch (error) {
    logger.error("recruiter_answer_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "RECRUITER_ANSWER_FAILED",
      message: "Unable to evaluate recruiter answer.",
    });
  }
};

exports.completeRecruiterSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await RecruiterSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json({
        success: false,
        code: "NOT_FOUND",
        message: "Recruiter session not found.",
      });
    }

    const answeredTurns = session.turns.filter((t) => t.answer && t.answer.trim());
    if (answeredTurns.length === 0) {
      return res.status(400).json({
        success: false,
        code: "NO_ANSWERS",
        message: "Answer at least one recruiter question before completing.",
      });
    }

    const commAvg = Math.round(
      answeredTurns.reduce((sum, t) => sum + (Number(t.communicationScore) || 0), 0) / answeredTurns.length
    );
    const clarityAvg = Math.round(
      answeredTurns.reduce((sum, t) => sum + (Number(t.clarityScore) || 0), 0) / answeredTurns.length
    );
    const overallScore = Math.round((commAvg + clarityAvg) / 2);

    session.status = "completed";
    session.completedAt = new Date();
    session.summary = {
      overallScore,
      communicationAverage: commAvg,
      clarityAverage: clarityAvg,
      stagesCompleted: answeredTurns.length,
      totalStages: RECRUITER_STAGES.length,
      recommendation:
        overallScore >= 75
          ? "Strong HR screen performance — ready for technical rounds."
          : overallScore >= 55
            ? "Moderate HR screen — tighten STAR examples and role alignment."
            : "Needs preparation — practice concise answers for projects, goals, and expectations.",
    };
    await session.save();

    return res.status(200).json({
      success: true,
      summary: session.summary,
      session,
    });
  } catch (error) {
    logger.error("recruiter_complete_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "RECRUITER_COMPLETE_FAILED",
      message: "Unable to complete recruiter session.",
    });
  }
};

exports.listRecruiterHistory = async (req, res) => {
  try {
    const sessions = await RecruiterSession.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.status(200).json({ success: true, sessions });
  } catch (error) {
    logger.error("recruiter_history_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "RECRUITER_HISTORY_FAILED",
      message: "Unable to fetch recruiter history.",
    });
  }
};

exports.getRecruiterSession = async (req, res) => {
  try {
    const session = await RecruiterSession.findOne({
      _id: req.params.sessionId,
      userId: req.user.id,
    }).lean();
    if (!session) {
      return res.status(404).json({
        success: false,
        code: "NOT_FOUND",
        message: "Recruiter session not found.",
      });
    }
    return res.status(200).json({ success: true, session });
  } catch (error) {
    logger.error("recruiter_get_failed", { requestId: req.requestId, error });
    return res.status(500).json({
      success: false,
      code: "RECRUITER_FETCH_FAILED",
      message: "Unable to load recruiter session.",
    });
  }
};

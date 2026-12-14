const Bookmark = require("../models/Bookmark");
const CompanyPrepPlan = require("../models/CompanyPrepPlan");
const SystemDesignAttempt = require("../models/SystemDesignAttempt");
const StudyPlanTask = require("../models/StudyPlanTask");
const Achievement = require("../models/Achievement");
const Feedback = require("../models/Feedback");
const Interview = require("../models/Interview");
const Resume = require("../models/resume");
const LessonProgress = require("../models/LessonProgress");
const Flashcard = require("../models/Flashcard");
const { askAIJson, sanitizePromptInput } = require("../services/aiService");
const logger = require("../utils/logger");

const SYSTEM_DESIGN_PROMPTS = [
  {
    id: "url-shortener",
    title: "Design a URL Shortener (bit.ly scale)",
    difficulty: "beginner",
    focus: ["Hashing & Base62", "Read-heavy Caching (Redis)", "SQL/NoSQL Partitioning", "Rate Limiting"],
  },
  {
    id: "notification-system",
    title: "Design a Multi-Channel Notification System",
    difficulty: "intermediate",
    focus: ["Message Queues (Kafka/SQS)", "Idempotency", "Retry & Dead-Letter Queues", "User Preferences"],
  },
  {
    id: "distributed-rate-limiter",
    title: "Design a Distributed API Rate Limiter",
    difficulty: "advanced",
    focus: ["Token Bucket / Sliding Window", "Redis Atomic Lua", "Consistent Hashing", "Fail-open vs Fail-closed"],
  },
];

// --- BOOKMARKS (F21, F31) ---
exports.listBookmarks = async (req, res) => {
  try {
    const items = await Bookmark.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.status(200).json({ success: true, items });
  } catch (error) {
    logger.error("bookmarks_list_failed", { error });
    return res.status(500).json({ success: false, code: "BOOKMARK_ERROR", message: "Unable to load bookmarks" });
  }
};

exports.addBookmark = async (req, res) => {
  try {
    const { kind, refId, title, domainOrLanguage = "", notes = "" } = req.body || {};
    if (!["question", "lesson"].includes(kind) || !refId || !title) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "kind, refId, and title are required" });
    }
    const item = await Bookmark.findOneAndUpdate(
      { userId: req.user.id, kind, refId: String(refId).trim() },
      {
        $set: {
          title: String(title).trim().slice(0, 240),
          domainOrLanguage: String(domainOrLanguage).trim().slice(0, 80),
          notes: String(notes).trim().slice(0, 600),
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    return res.status(201).json({ success: true, item });
  } catch (error) {
    logger.error("bookmarks_add_failed", { error });
    return res.status(500).json({ success: false, code: "BOOKMARK_ERROR", message: "Unable to save bookmark" });
  }
};

exports.deleteBookmark = async (req, res) => {
  try {
    const deleted = await Bookmark.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Bookmark not found" });
    }
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("bookmarks_delete_failed", { error });
    return res.status(500).json({ success: false, code: "BOOKMARK_ERROR", message: "Unable to delete bookmark" });
  }
};

// --- COMPANY-SPECIFIC PREP (F23) ---
exports.listCompanyPreps = async (req, res) => {
  try {
    const plans = await CompanyPrepPlan.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20).lean();
    return res.status(200).json({ success: true, plans });
  } catch (error) {
    logger.error("company_prep_list_failed", { error });
    return res.status(500).json({ success: false, code: "PREP_ERROR", message: "Unable to load company prep plans" });
  }
};

exports.createCompanyPrep = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const company = sanitizePromptInput(String(body.company || ""), 100);
    const targetRole = sanitizePromptInput(String(body.targetRole || ""), 120);
    const experienceLevel = ["beginner", "intermediate", "advanced"].includes(body.experienceLevel)
      ? body.experienceLevel
      : "intermediate";
    const interviewType = ["technical", "hr", "coding", "mixed"].includes(body.interviewType)
      ? body.interviewType
      : "mixed";

    if (!company || !targetRole) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "company and targetRole are required" });
    }

    let focusAreas = [
      `${targetRole} core fundamentals`,
      `System & architecture trade-offs for ${company}-scale products`,
      "Behavioral STAR stories & ownership",
    ];
    let sampleQuestions = [
      `Walk through a technical project you built that relates to ${targetRole}.`,
      `How would you debug a high-latency endpoint in a ${targetRole} service?`,
      `Tell me about a time you resolved a disagreement in an engineering team.`,
    ];

    try {
      const ai = await askAIJson(
        `Generate a realistic, non-leaked preparation plan for ${company} (${targetRole}, ${experienceLevel}, ${interviewType}).
Return ONLY JSON: {"focusAreas": ["..."], "sampleQuestions": ["..."]}. Do not claim questions are official or leaked.`,
        `Company: ${company}\nRole: ${targetRole}\nLevel: ${experienceLevel}\nType: ${interviewType}`,
        { maxTokens: 900, temperature: 0.3 }
      );
      if (Array.isArray(ai?.focusAreas) && ai.focusAreas.length) {
        focusAreas = ai.focusAreas.slice(0, 6).map((x) => String(x).slice(0, 180));
      }
      if (Array.isArray(ai?.sampleQuestions) && ai.sampleQuestions.length) {
        sampleQuestions = ai.sampleQuestions.slice(0, 6).map((x) => String(x).slice(0, 300));
      }
    } catch {
      // Deterministic fallback above
    }

    const plan = await CompanyPrepPlan.create({
      userId: req.user.id,
      company,
      targetRole,
      experienceLevel,
      interviewType,
      focusAreas,
      sampleQuestions,
      aiGenerated: true,
    });

    return res.status(201).json({ success: true, plan });
  } catch (error) {
    logger.error("company_prep_create_failed", { error });
    return res.status(500).json({ success: false, code: "PREP_ERROR", message: "Unable to create company prep plan" });
  }
};

// --- SYSTEM DESIGN PRACTICE (F27) ---
exports.listSystemDesign = async (req, res) => {
  try {
    const attempts = await SystemDesignAttempt.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20).lean();
    return res.status(200).json({ success: true, prompts: SYSTEM_DESIGN_PROMPTS, attempts });
  } catch (error) {
    logger.error("system_design_list_failed", { error });
    return res.status(500).json({ success: false, code: "DESIGN_ERROR", message: "Unable to load system design practice" });
  }
};

exports.submitSystemDesign = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const prompt = SYSTEM_DESIGN_PROMPTS.find((p) => p.id === body.promptId) || SYSTEM_DESIGN_PROMPTS[0];
    const requirements = sanitizePromptInput(String(body.requirements || ""), 3000);
    const architecture = sanitizePromptInput(String(body.architecture || ""), 5000);
    const dataModelAndApi = sanitizePromptInput(String(body.dataModelAndApi || ""), 4000);
    const scalingAndTradeoffs = sanitizePromptInput(String(body.scalingAndTradeoffs || ""), 4000);

    if (!architecture && !requirements) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Please provide requirements or architecture details." });
    }

    let score = 0;
    if (requirements.length > 20) score += 25;
    if (architecture.length > 40) score += 30;
    if (dataModelAndApi.length > 20) score += 25;
    if (scalingAndTradeoffs.length > 20) score += 20;

    let feedback = `Structured rubric check (${score}/100): Cover requirements, component boundaries, database/API design, and scaling trade-offs.`;
    try {
      const ai = await askAIJson(
        `Evaluate this system design submission for "${prompt.title}". Return ONLY JSON: {"score": 75, "feedback": "..."} referencing the candidate's actual design.`,
        JSON.stringify({ requirements, architecture, dataModelAndApi, scalingAndTradeoffs }),
        { maxTokens: 700, temperature: 0.2 }
      );
      if (Number.isFinite(Number(ai?.score))) {
        score = Math.max(0, Math.min(100, Math.round(Number(ai.score))));
      }
      if (typeof ai?.feedback === "string" && ai.feedback.trim()) {
        feedback = ai.feedback.trim();
      }
    } catch {
      // Deterministic rubric score/feedback above
    }

    const attempt = await SystemDesignAttempt.create({
      userId: req.user.id,
      promptId: prompt.id,
      promptTitle: prompt.title,
      requirements,
      architecture,
      dataModelAndApi,
      scalingAndTradeoffs,
      feedback,
      score,
    });

    return res.status(201).json({ success: true, attempt });
  } catch (error) {
    logger.error("system_design_submit_failed", { error });
    return res.status(500).json({ success: false, code: "DESIGN_ERROR", message: "Unable to save system design attempt" });
  }
};

// --- AI STUDY PLANNER (F32) ---
exports.listStudyTasks = async (req, res) => {
  try {
    const tasks = await StudyPlanTask.find({ userId: req.user.id }).sort({ scheduledDate: 1, createdAt: -1 }).limit(100).lean();
    return res.status(200).json({ success: true, tasks });
  } catch (error) {
    logger.error("study_plan_list_failed", { error });
    return res.status(500).json({ success: false, code: "STUDY_PLAN_ERROR", message: "Unable to load study planner" });
  }
};

exports.createStudyTask = async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const title = String(body.title || "").trim().slice(0, 160);
    const scheduledDate = String(body.scheduledDate || new Date().toISOString().slice(0, 10)).trim().slice(0, 20);
    const durationMinutes = Math.min(480, Math.max(10, Number(body.durationMinutes) || 45));
    if (!title) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Task title is required" });
    }
    const task = await StudyPlanTask.create({
      userId: req.user.id,
      title,
      targetRole: String(body.targetRole || "").trim().slice(0, 120),
      scheduledDate,
      durationMinutes,
      completed: false,
      reminderOptIn: Boolean(body.reminderOptIn),
    });
    return res.status(201).json({ success: true, task });
  } catch (error) {
    logger.error("study_plan_create_failed", { error });
    return res.status(500).json({ success: false, code: "STUDY_PLAN_ERROR", message: "Unable to create study task" });
  }
};

exports.updateStudyTask = async (req, res) => {
  try {
    const updates = {};
    if (req.body?.completed !== undefined) updates.completed = Boolean(req.body.completed);
    if (typeof req.body?.scheduledDate === "string") updates.scheduledDate = req.body.scheduledDate.trim().slice(0, 20);
    if (typeof req.body?.title === "string" && req.body.title.trim()) updates.title = req.body.title.trim().slice(0, 160);
    const task = await StudyPlanTask.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { returnDocument: "after" }
    );
    if (!task) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Study task not found" });
    }
    return res.status(200).json({ success: true, task });
  } catch (error) {
    logger.error("study_plan_update_failed", { error });
    return res.status(500).json({ success: false, code: "STUDY_PLAN_ERROR", message: "Unable to update study task" });
  }
};

exports.deleteStudyTask = async (req, res) => {
  try {
    const deleted = await StudyPlanTask.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Study task not found" });
    }
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("study_plan_delete_failed", { error });
    return res.status(500).json({ success: false, code: "STUDY_PLAN_ERROR", message: "Unable to delete study task" });
  }
};

// --- IDEMPOTENT ACHIEVEMENTS & GAMIFICATION (F33) ---
exports.getAchievements = async (req, res) => {
  try {
    const userId = req.user.id;
    const [interviews, resumes, lessons] = await Promise.all([
      Interview.find({ userId, isComplete: true }).select("score").lean(),
      Resume.countDocuments({ userId }),
      LessonProgress.countDocuments({ userId, completed: true }),
    ]);

    const criteria = [
      {
        badgeId: "first_interview",
        title: "First Mock Interview",
        description: "Completed your first mock interview session.",
        points: 100,
        earned: interviews.length >= 1,
      },
      {
        badgeId: "above_average_score",
        title: "70%+ Readiness Performer",
        description: "Achieved 70% or higher in a completed mock interview.",
        points: 150,
        earned: interviews.some((i) => Number(i.score) >= 70),
      },
      {
        badgeId: "resume_uploaded",
        title: "Resume Analyzed",
        description: "Uploaded a resume for ATS & skill-gap analysis.",
        points: 75,
        earned: resumes >= 1,
      },
      {
        badgeId: "first_lesson",
        title: "Code Learner",
        description: "Completed your first lesson in the Learning Lab.",
        points: 75,
        earned: lessons >= 1,
      },
    ];

    for (const c of criteria) {
      if (c.earned) {
        await Achievement.findOneAndUpdate(
          { userId, badgeId: c.badgeId },
          {
            $setOnInsert: {
              userId,
              badgeId: c.badgeId,
              title: c.title,
              description: c.description,
              points: c.points,
              awardedAt: new Date(),
            },
          },
          { upsert: true, returnDocument: "after" }
        );
      }
    }

    const awarded = await Achievement.find({ userId }).sort({ awardedAt: -1 }).lean();
    const totalPoints = awarded.reduce((sum, a) => sum + (Number(a.points) || 0), 0);

    return res.status(200).json({
      success: true,
      totalPoints,
      awarded,
      catalog: criteria,
    });
  } catch (error) {
    logger.error("achievements_fetch_failed", { error });
    return res.status(500).json({ success: false, code: "ACHIEVEMENTS_ERROR", message: "Unable to load achievements" });
  }
};

// --- FEEDBACK FORM (F21) ---
exports.submitFeedback = async (req, res) => {
  try {
    const category = ["bug", "feature", "general"].includes(req.body?.category)
      ? req.body.category
      : "general";
    const message = String(req.body?.message || "").trim().slice(0, 2000);
    if (message.length < 5) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Feedback message must be at least 5 characters.",
      });
    }
    const item = await Feedback.create({
      userId: req.user?.id || null,
      category,
      message,
    });
    return res.status(201).json({
      success: true,
      message: "Thank you for your feedback!",
      id: String(item._id),
    });
  } catch (error) {
    logger.error("feedback_submit_failed", { error });
    return res.status(500).json({ success: false, code: "FEEDBACK_ERROR", message: "Unable to submit feedback" });
  }
};

// --- FLASHCARDS WITH SM-2 SPACED REPETITION (F23) ---
function computeSm2(card, quality) {
  const q = Math.max(0, Math.min(5, Number(quality) || 0));
  let easeFactor = Number(card.easeFactor) || 2.5;
  let intervalDays = Number(card.intervalDays) || 0;
  let repetitions = Number(card.repetitions) || 0;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Math.round((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))) * 100) / 100
  );

  const nextReviewAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  return { easeFactor, intervalDays, repetitions, nextReviewAt, lastReviewedAt: new Date() };
}

exports.computeSm2 = computeSm2;

exports.listFlashcards = async (req, res) => {
  try {
    const cards = await Flashcard.find({ userId: req.user.id })
      .sort({ nextReviewAt: 1, createdAt: -1 })
      .limit(200)
      .lean();
    return res.status(200).json({ success: true, cards });
  } catch (error) {
    logger.error("flashcards_list_failed", { error });
    return res.status(500).json({ success: false, code: "FLASHCARD_ERROR", message: "Unable to load flashcards" });
  }
};

exports.createFlashcard = async (req, res) => {
  try {
    const front = String(req.body?.front || "").trim().slice(0, 600);
    const back = String(req.body?.back || "").trim().slice(0, 2000);
    const deck = String(req.body?.deck || "General").trim().slice(0, 80) || "General";
    if (!front || !back) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "front and back are required" });
    }
    const card = await Flashcard.create({ userId: req.user.id, deck, front, back });
    return res.status(201).json({ success: true, card });
  } catch (error) {
    logger.error("flashcards_create_failed", { error });
    return res.status(500).json({ success: false, code: "FLASHCARD_ERROR", message: "Unable to create flashcard" });
  }
};

exports.reviewFlashcard = async (req, res) => {
  try {
    const qualityMap = { again: 1, hard: 3, good: 4, easy: 5 };
    const rawRating = String(req.body?.rating || "").toLowerCase().trim();
    const quality = qualityMap[rawRating] ?? Number(req.body?.quality);
    if (!Number.isFinite(quality) || quality < 0 || quality > 5) {
      return res.status(400).json({ success: false, code: "VALIDATION_ERROR", message: "Valid rating (again/hard/good/easy) required" });
    }
    const existing = await Flashcard.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Flashcard not found" });
    }
    const next = computeSm2(existing, quality);
    const card = await Flashcard.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: next },
      { returnDocument: "after" }
    );
    return res.status(200).json({ success: true, card });
  } catch (error) {
    logger.error("flashcards_review_failed", { error });
    return res.status(500).json({ success: false, code: "FLASHCARD_ERROR", message: "Unable to review flashcard" });
  }
};

exports.deleteFlashcard = async (req, res) => {
  try {
    const deleted = await Flashcard.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Flashcard not found" });
    }
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("flashcards_delete_failed", { error });
    return res.status(500).json({ success: false, code: "FLASHCARD_ERROR", message: "Unable to delete flashcard" });
  }
};

// --- SSRF-SAFE GITHUB REPO & README REVIEW (F26) ---
function parsePublicGitHubRepo(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || "").trim());
    if (parsed.protocol !== "https:" || parsed.hostname.toLowerCase() !== "github.com") {
      return null;
    }
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, "");
    if (!/^[a-zA-Z0-9_.-]{1,100}$/.test(owner) || !/^[a-zA-Z0-9_.-]{1,100}$/.test(repo)) {
      return null;
    }
    return { owner, repo };
  } catch {
    return null;
  }
}

exports.parsePublicGitHubRepo = parsePublicGitHubRepo;

exports.reviewGitHubRepo = async (req, res) => {
  try {
    const parsed = parsePublicGitHubRepo(req.body?.repoUrl);
    if (!parsed) {
      return res.status(400).json({
        success: false,
        code: "INVALID_GITHUB_URL",
        message: "Please enter a valid public https://github.com/<owner>/<repo> URL.",
      });
    }

    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "AI-Mock-Interview-Reviewer",
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    };

    const repoRes = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.repo}`, {
      headers,
      signal: AbortSignal.timeout(10_000),
    });

    if (!repoRes.ok) {
      return res.status(repoRes.status === 404 ? 404 : 502).json({
        success: false,
        code: "GITHUB_FETCH_FAILED",
        message:
          repoRes.status === 404
            ? "Public GitHub repository not found (private repositories are not accessed)."
            : `GitHub API returned status ${repoRes.status}.`,
      });
    }

    const repoData = await repoRes.json();
    let readmeText = "";
    const readmeRes = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/readme`,
      { headers, signal: AbortSignal.timeout(10_000) }
    );
    if (readmeRes.ok) {
      const readmeJson = await readmeRes.json();
      if (readmeJson.encoding === "base64" && readmeJson.content) {
        readmeText = Buffer.from(readmeJson.content, "base64").toString("utf8").slice(0, 8000);
      }
    }

    const lowerReadme = readmeText.toLowerCase();
    const checks = {
      hasDescription: Boolean(repoData.description && repoData.description.trim().length > 10),
      hasReadme: readmeText.length > 100,
      hasSetupSteps: /install|setup|getting started|npm |yarn |pip /.test(lowerReadme),
      hasTestsMentioned: /test|jest|vitest|pytest|mocha|cypress/.test(lowerReadme),
      hasLicense: Boolean(repoData.license?.spdx_id && repoData.license.spdx_id !== "NOASSERTION"),
    };

    const score = Object.values(checks).filter(Boolean).length * 20;
    const suggestions = [];
    if (!checks.hasDescription) suggestions.push("Add a concise 1-sentence project description on GitHub.");
    if (!checks.hasReadme) suggestions.push("Add a README.md explaining what the project solves and key features.");
    if (!checks.hasSetupSteps) suggestions.push("Include local setup and run commands in your README.");
    if (!checks.hasTestsMentioned) suggestions.push("Document how to run automated tests or add a test suite.");
    if (!checks.hasLicense) suggestions.push("Add an open-source license (e.g. MIT) if sharing publicly.");

    const resumeBullets = [
      `Built ${repoData.name}${repoData.language ? ` using ${repoData.language}` : ""}${repoData.description ? ` — ${repoData.description}` : ""}.`,
      `Maintained public repository documentation and modular codebase (${repoData.stargazers_count || 0} stars, ${repoData.forks_count || 0} forks).`,
    ];

    return res.status(200).json({
      success: true,
      repo: {
        fullName: repoData.full_name,
        description: repoData.description || "",
        language: repoData.language || "Unknown",
        stars: repoData.stargazers_count || 0,
        forks: repoData.forks_count || 0,
        updatedAt: repoData.updated_at,
        url: repoData.html_url,
      },
      readmeScore: score,
      checks,
      suggestions,
      resumeBullets,
    });
  } catch (error) {
    logger.error("github_review_failed", { error });
    return res.status(500).json({
      success: false,
      code: "GITHUB_REVIEW_ERROR",
      message: "Unable to review GitHub repository right now.",
    });
  }
};

const Note = require("../models/Note");
const JobApplication = require("../models/JobApplication");
const Interview = require("../models/Interview");
const {
  GD_TOPICS,
  GENERIC_ROUND_TEMPLATES,
  CS_REVISION_SHEETS,
  generateProjectDeepDive,
  buildVivaPack,
  generateSimulatedGdTurns,
  buildIntroDraft,
  evaluateTeachBack,
  parseRecruiterEmail,
} = require("../services/partGService");

exports.projectDeepDive = async (req, res) => {
  const out = generateProjectDeepDive(req.body?.resumeText || "");
  return res.status(200).json({ success: true, ...out });
};

exports.vivaPack = async (req, res) => {
  const pack = buildVivaPack(req.body || {});
  return res.status(200).json({ success: true, ...pack });
};

exports.gdTopics = async (_req, res) => {
  return res.status(200).json({ success: true, topics: GD_TOPICS });
};

exports.gdTurn = async (req, res) => {
  const result = generateSimulatedGdTurns(req.body?.topic || "", req.body?.userTurn || "");
  if (result.blocked) return res.status(400).json({ success: false, message: result.message });
  return res.status(200).json({ success: true, ...result });
};

exports.introBuilder = async (req, res) => {
  const result = buildIntroDraft(req.body || {});
  return res.status(200).json({ success: true, ...result });
};

exports.roundTemplates = async (_req, res) => {
  return res.status(200).json({ success: true, templates: GENERIC_ROUND_TEMPLATES });
};

exports.revisionSheets = async (_req, res) => {
  return res.status(200).json({ success: true, sheets: CS_REVISION_SHEETS });
};

exports.teachBackCheck = async (req, res) => {
  const out = evaluateTeachBack(
    req.body?.explanation || "",
    Array.isArray(req.body?.requiredConcepts) ? req.body.requiredConcepts : []
  );
  return res.status(200).json({ success: true, ...out });
};

exports.emailParse = async (req, res) => {
  const out = parseRecruiterEmail(req.body?.emailText || "");
  return res.status(200).json({ success: true, ...out });
};

exports.dailyLogCreate = async (req, res) => {
  const date = String(req.body?.date || new Date().toISOString().slice(0, 10)).slice(0, 20);
  const summary = String(req.body?.summary || "").trim().slice(0, 2000);
  if (!summary) return res.status(400).json({ success: false, message: "Log summary is required." });
  const entry = await Note.create({
    userId: req.user._id,
    title: `Daily Log: ${date}`,
    body: summary,
    entityType: "daily-log",
  });
  return res.status(201).json({ success: true, entry });
};

exports.dailyLogList = async (req, res) => {
  const logs = await Note.find({ userId: req.user._id, entityType: "daily-log" })
    .sort({ createdAt: -1 })
    .limit(60)
    .lean();
  return res.status(200).json({ success: true, logs });
};

exports.portabilityExport = async (req, res) => {
  const userId = req.user._id;
  const [notes, jobs, interviews] = await Promise.all([
    Note.find({ userId }).lean(),
    JobApplication.find({ userId }).lean(),
    Interview.find({ userId }).select("domain level overallScore status createdAt").lean(),
  ]);
  return res.status(200).json({
    success: true,
    schemaVersion: "2.0",
    exportedAt: new Date().toISOString(),
    data: { notes, jobs, interviews },
  });
};

const {
  CASE_LIBRARY,
  ENGLISH_EXERCISES,
  CAREER_PATHS,
  getDailyPersonalQuestion,
  computePerformanceInsights,
} = require("../services/partGService");

const githubCache = new Map();

exports.getCases = async (_req, res) => {
  return res.status(200).json({ success: true, cases: CASE_LIBRARY });
};

exports.getEnglishLab = async (_req, res) => {
  return res.status(200).json({ success: true, exercises: ENGLISH_EXERCISES });
};

exports.listExperienceLog = async (req, res) => {
  const logs = await Note.find({ userId: req.user._id, entityType: "experience" })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return res.status(200).json({ success: true, logs });
};

exports.createExperienceLog = async (req, res) => {
  const companyOrRole = String(req.body?.companyOrRole || "Interview Round").trim().slice(0, 100);
  const notes = String(req.body?.notes || "").trim().slice(0, 3000);
  if (!notes) return res.status(400).json({ success: false, message: "Experience notes are required." });
  const entry = await Note.create({
    userId: req.user._id,
    title: companyOrRole,
    body: notes,
    entityType: "experience",
  });
  return res.status(201).json({ success: true, entry });
};

exports.dailyQuestion = async (_req, res) => {
  return res.status(200).json({ success: true, question: getDailyPersonalQuestion() });
};

exports.careerPaths = async (_req, res) => {
  return res.status(200).json({ success: true, paths: CAREER_PATHS });
};

exports.performanceInsights = async (req, res) => {
  const interviews = await Interview.find({ userId: req.user._id }).select("overallScore domain createdAt").lean();
  return res.status(200).json({ success: true, ...computePerformanceInsights(interviews) });
};

exports.githubProfileSync = async (req, res) => {
  const username = String(req.query?.username || "").trim();
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    return res.status(400).json({ success: false, message: "Enter a valid GitHub username." });
  }
  const cached = githubCache.get(username.toLowerCase());
  if (cached && Date.now() - cached.fetchedAtMs < 5 * 60 * 1000) {
    return res.status(200).json({ success: true, ...cached.data, cached: true });
  }
  try {
    const resp = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`, {
      headers: { "User-Agent": "AI-Mock-Interview-App", Accept: "application/vnd.github+json" },
    });
    if (!resp.ok) {
      return res.status(resp.status).json({ success: false, message: "Could not fetch public GitHub repos right now." });
    }
    const repos = await resp.json();
    const mapped = (Array.isArray(repos) ? repos : []).map((r) => ({
      name: r.name,
      url: r.html_url,
      language: r.language || "Other",
      stars: r.stargazers_count || 0,
      description: r.description || "",
    }));
    const payload = { username, repos: mapped, lastSynced: new Date().toISOString() };
    githubCache.set(username.toLowerCase(), { fetchedAtMs: Date.now(), data: payload });
    return res.status(200).json({ success: true, ...payload, cached: false });
  } catch {
    return res.status(502).json({ success: false, message: "GitHub API unavailable." });
  }
};

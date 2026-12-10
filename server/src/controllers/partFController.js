const Resume = require("../models/resume");
const Interview = require("../models/Interview");
const JobApplication = require("../models/JobApplication");
const Note = require("../models/Note");
const AssistantConversation = require("../models/AssistantConversation");
const PartFKnowledgeBase = require("../models/PartFKnowledgeBase");
const PartFSandboxItem = require("../models/PartFSandboxItem");
const PartFApiKey = require("../models/PartFApiKey");
const PartFCalendarToken = require("../models/PartFCalendarToken");
const { getFeatureFlags } = require("../config/featureFlags");
const { validateConfig } = require("../config/env");
const {
  simulateAtsParse,
  buildTailoringWorkshop,
} = require("../services/partFService");
const logger = require("../utils/logger");

function stripUnsafeHtml(str = "") {
  return String(str)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .trim();
}

exports.atsSimulate = async (req, res) => {
  try {
    if (!getFeatureFlags().atsSimulator) {
      return res.status(403).json({ success: false, message: "ATS Simulator is disabled by feature flag." });
    }
    const { resumeId, text } = req.body || {};
    let sourceText = typeof text === "string" ? text : "";

    if (!sourceText && resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id }).lean();
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found." });
      }
      sourceText = resume.resumeText || "";
    }

    if (!sourceText.trim()) {
      return res.status(400).json({ success: false, message: "Provide resume text or select a stored resume." });
    }
    if (sourceText.length > 30000) {
      return res.status(400).json({ success: false, message: "Resume text exceeds 30,000 character limit." });
    }

    const result = simulateAtsParse(sourceText);
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    logger.error("atsSimulate error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to run ATS parser simulation." });
  }
};

exports.tailorWorkshop = async (req, res) => {
  try {
    if (!getFeatureFlags().resumeWorkshop) {
      return res.status(403).json({ success: false, message: "Resume Tailoring Workshop is disabled by feature flag." });
    }
    const { resumeId, resumeText, jdText, confirmedSkills } = req.body || {};
    let sourceText = typeof resumeText === "string" ? resumeText : "";

    if (!sourceText && resumeId) {
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user._id }).lean();
      if (!resume) {
        return res.status(404).json({ success: false, message: "Resume not found." });
      }
      sourceText = resume.resumeText || "";
    }

    if (!sourceText.trim() || typeof jdText !== "string" || !jdText.trim()) {
      return res.status(400).json({ success: false, message: "Both resume text and job description text are required." });
    }
    if (jdText.length > 15000) {
      return res.status(400).json({ success: false, message: "Job description exceeds 15,000 character limit." });
    }

    const workshop = buildTailoringWorkshop(sourceText, jdText, Array.isArray(confirmedSkills) ? confirmedSkills : []);
    return res.status(200).json({ success: true, ...workshop });
  } catch (err) {
    logger.error("tailorWorkshop error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to build tailoring workshop." });
  }
};

exports.getJourneyTimeline = async (req, res) => {
  try {
    if (!getFeatureFlags().journeyTimeline) {
      return res.status(403).json({ success: false, message: "Learning Journey Timeline is disabled by feature flag." });
    }
    const userId = req.user._id;
    const [interviews, resumes, jobs, notes] = await Promise.all([
      Interview.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
      Resume.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
      JobApplication.find({ userId }).sort({ createdAt: -1 }).limit(15).lean(),
      Note.find({ userId }).sort({ createdAt: -1 }).limit(25).lean(),
    ]);

    const events = [];
    for (const i of interviews) {
      events.push({
        id: `int-${i._id}`,
        type: "interview",
        title: `Mock Interview: ${i.domain || "General"} (${i.level || "intermediate"})`,
        detail: typeof i.overallScore === "number" ? `Score: ${i.overallScore}/10` : `Status: ${i.status || "completed"}`,
        createdAt: i.createdAt,
      });
    }
    for (const r of resumes) {
      events.push({
        id: `res-${r._id}`,
        type: "resume",
        title: `Resume Analysis: ${r.originalName || "Uploaded Resume"}`,
        detail:
          typeof r.atsReport?.overallScore === "number"
            ? `Readiness check: ${r.atsReport.overallScore}%`
            : "Analyzed",
        createdAt: r.createdAt,
      });
    }
    for (const j of jobs) {
      events.push({
        id: `job-${j._id}`,
        type: "application",
        title: `Application: ${j.role || "Role"} @ ${j.company || "Company"}`,
        detail: `Stage: ${j.status || "saved"}`,
        createdAt: j.createdAt,
      });
    }
    for (const n of notes) {
      events.push({
        id: `note-${n._id}`,
        type: n.entityType === "journal" ? "journal" : "note",
        title: n.title || "Reflection Note",
        detail: n.body || "",
        createdAt: n.createdAt,
      });
    }

    events.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return res.status(200).json({
      success: true,
      events: events.slice(0, 50),
      prompts: [
        "What concept felt hardest this week?",
        "Which mistake did I turn into a lesson?",
        "What is one focused step I will try next?",
      ],
    });
  } catch (err) {
    logger.error("getJourneyTimeline error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to load learning journey timeline." });
  }
};

exports.createJournalEntry = async (req, res) => {
  try {
    if (!getFeatureFlags().journeyTimeline) {
      return res.status(403).json({ success: false, message: "Learning Journey Timeline is disabled by feature flag." });
    }
    const title = stripUnsafeHtml(req.body?.title || "Weekly Reflection").slice(0, 120);
    const content = stripUnsafeHtml(req.body?.content || "").slice(0, 3000);
    if (!content) {
      return res.status(400).json({ success: false, message: "Reflection content is required." });
    }

    const entry = await Note.create({
      userId: req.user._id,
      title,
      body: content,
      entityType: "journal",
    });

    return res.status(201).json({ success: true, entry });
  } catch (err) {
    logger.error("createJournalEntry error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to save reflection journal entry." });
  }
};

exports.getAiUsage = async (req, res) => {
  try {
    if (!getFeatureFlags().aiUsageDashboard) {
      return res.status(403).json({ success: false, message: "AI Usage Dashboard is disabled by feature flag." });
    }
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const userId = req.user._id;
    const [interviewsToday, resumesToday, assistantChatsToday] = await Promise.all([
      Interview.countDocuments({ userId, createdAt: { $gte: startOfDay } }),
      Resume.countDocuments({ userId, createdAt: { $gte: startOfDay } }),
      AssistantConversation.countDocuments({ userId, updatedAt: { $gte: startOfDay } }),
    ]);

    const dailyLimit = 30;
    const totalUsed = interviewsToday + resumesToday + assistantChatsToday;
    const remaining = Math.max(0, dailyLimit - totalUsed);
    const check = validateConfig({ requireDatabase: false });

    return res.status(200).json({
      success: true,
      todayCounts: {
        interviews: interviewsToday,
        resumes: resumesToday,
        assistant: assistantChatsToday,
        total: totalUsed,
      },
      dailyLimit,
      remaining,
      providers: check.providers || {},
      privacyNote: "Usage counters only. Prompt and response text are never stored in usage metrics.",
    });
  } catch (err) {
    logger.error("getAiUsage error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to fetch AI usage summary." });
  }
};

const crypto = require("crypto");
const {
  chunkText,
  askKnowledgeBase,
  generatePortfolioHtml,
  generateLatexResume,
  isSafeExternalHttpsUrl,
  signWebhookPayload,
  generateIcsFeed,
  runContentQualityChecks,
} = require("../services/partFAdvancedService");

exports.kbIndex = async (req, res) => {
  try {
    const userId = req.user._id;
    const notes = await Note.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(100).lean();
    const chunks = [];
    for (const n of notes) {
      chunks.push(...chunkText(n.body, n._id, n.title));
    }
    const indexed = await PartFKnowledgeBase.findOneAndUpdate(
      { userId },
      { $set: { chunks: chunks.slice(0, 2000) } },
      { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true }
    ).select("chunks");
    return res.status(200).json({ success: true, indexedChunks: indexed.chunks.length });
  } catch (err) {
    logger.error("kbIndex error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to index knowledge base." });
  }
};

exports.kbStatus = async (req, res) => {
  const index = await PartFKnowledgeBase.findOne({ userId: req.user._id })
    .select("chunks")
    .lean();
  return res.status(200).json({
    success: true,
    indexedChunks: index?.chunks.length || 0,
  });
};

exports.kbAsk = async (req, res) => {
  const question = String(req.body?.question || "").trim();
  const index = await PartFKnowledgeBase.findOne({ userId: req.user._id })
    .select("chunks")
    .lean();
  const result = askKnowledgeBase(question, index?.chunks || []);
  return res.status(200).json({ success: true, ...result });
};

exports.kbDelete = async (req, res) => {
  await PartFKnowledgeBase.deleteOne({ userId: req.user._id });
  return res.status(200).json({ success: true, indexedChunks: 0 });
};

exports.generatePortfolio = async (req, res) => {
  const html = generatePortfolioHtml(req.body || {});
  return res.status(200).json({ success: true, html });
};

exports.exportLatex = async (req, res) => {
  const tex = generateLatexResume(req.body || {});
  return res.status(200).json({ success: true, tex });
};

exports.sandboxList = async (req, res) => {
  const userId = req.user._id;
  const storedItems = await PartFSandboxItem.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  const items = storedItems.length
    ? storedItems.map((item) => ({
        id: String(item._id),
        name: item.name,
        status: item.status,
      }))
    : [
    { id: "sample-1", name: "Sample Task", status: "open" },
  ];
  return res.status(200).json({ success: true, items });
};

exports.sandboxCreate = async (req, res) => {
  const userId = req.user._id;
  const name = stripUnsafeHtml(req.body?.name || "").slice(0, 80);
  if (!name) return res.status(400).json({ success: false, message: "Item name is required." });
  const created = await PartFSandboxItem.create({ userId, name, status: "open" });
  const item = { id: String(created._id), name: created.name, status: created.status };
  const overflow = await PartFSandboxItem.find({ userId })
    .sort({ createdAt: -1 })
    .skip(20)
    .select("_id")
    .lean();
  if (overflow.length) {
    await PartFSandboxItem.deleteMany({
      userId,
      _id: { $in: overflow.map((record) => record._id) },
    });
  }
  const storedItems = await PartFSandboxItem.find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  const next = storedItems.map((record) => ({
    id: String(record._id),
    name: record.name,
    status: record.status,
  }));
  return res.status(201).json({ success: true, item, items: next });
};

exports.createApiKey = async (req, res) => {
  const userId = req.user._id;
  const label = stripUnsafeHtml(req.body?.label || "Personal Read-Only Key").slice(0, 60);
  const rawToken = `ami_ro_${crypto.randomBytes(18).toString("hex")}`;
  const hash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const entry = await PartFApiKey.create({
    userId,
    keyId: crypto.randomUUID(),
    label,
    prefix: rawToken.slice(0, 12),
    tokenHash: hash,
  });
  const overflow = await PartFApiKey.find({ userId })
    .sort({ createdAt: -1 })
    .skip(5)
    .select("_id")
    .lean();
  if (overflow.length) {
    await PartFApiKey.deleteMany({
      userId,
      _id: { $in: overflow.map((record) => record._id) },
    });
  }
  return res.status(201).json({
    success: true,
    token: rawToken,
    key: {
      id: entry.keyId,
      label: entry.label,
      prefix: entry.prefix,
      createdAt: entry.createdAt,
    },
  });
};

exports.listApiKeys = async (req, res) => {
  const records = await PartFApiKey.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .select("keyId label prefix createdAt")
    .lean();
  const list = records.map(({ keyId, label, prefix, createdAt }) => ({
    id: keyId,
    label,
    prefix,
    createdAt,
  }));
  return res.status(200).json({ success: true, keys: list });
};

exports.revokeApiKey = async (req, res) => {
  await PartFApiKey.deleteOne({
    userId: req.user._id,
    keyId: req.params.id,
  });
  return res.status(200).json({ success: true });
};

exports.readOnlyExport = async (req, res) => {
  const userId = req.user._id;
  const [notes, jobs] = await Promise.all([
    Note.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
    JobApplication.find({ userId }).sort({ createdAt: -1 }).limit(50).lean(),
  ]);
  return res.status(200).json({ success: true, scope: "read-only", notes, jobs });
};

exports.validateWebhook = async (req, res) => {
  const check = isSafeExternalHttpsUrl(req.body?.url || "");
  if (!check.ok) {
    return res.status(400).json({ success: false, message: check.reason });
  }
  const signature = signWebhookPayload("preview-secret", { event: "session.completed" });
  return res.status(200).json({ success: true, url: check.url, sampleSignature: signature });
};

exports.createIcsToken = async (req, res) => {
  const userId = req.user._id;
  const token = crypto.randomBytes(16).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const record = await PartFCalendarToken.create({ userId, tokenHash });
  await PartFCalendarToken.deleteMany({
    userId,
    _id: { $ne: record._id },
  });
  return res.status(201).json({ success: true, token, feedPath: `/api/part-f/calendar/${token}.ics` });
};

exports.revokeIcsToken = async (req, res) => {
  await PartFCalendarToken.deleteMany({ userId: req.user._id });
  return res.status(200).json({ success: true });
};

exports.serveIcsFeed = async (req, res) => {
  const token = String(req.params.token || "").replace(/\.ics$/i, "");
  if (!/^[a-f0-9]{32}$/i.test(token)) {
    return res.status(404).send("Calendar feed not found or revoked.");
  }
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const record = await PartFCalendarToken.findOne({ tokenHash })
    .select("userId")
    .lean();
  if (!record) return res.status(404).send("Calendar feed not found or revoked.");
  const userId = record.userId;
  const jobs = await JobApplication.find({ userId }).limit(20).lean();
  const events = jobs.map((j) => ({
    id: String(j._id),
    date: j.updatedAt || j.createdAt,
    title: `Follow up: ${j.role || "Role"} @ ${j.company || "Company"}`,
  }));
  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  return res.status(200).send(generateIcsFeed(events));
};

exports.qualityCheck = async (req, res) => {
  const result = runContentQualityChecks(req.body || {});
  return res.status(200).json({ success: true, ...result });
};

const { generateDocxResumeBuffer } = require("../services/partFAdvancedService");

exports.exportDocx = async (req, res) => {
  try {
    const buffer = await generateDocxResumeBuffer(req.body || {});
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader("Content-Disposition", 'attachment; filename="resume.docx"');
    return res.status(200).send(buffer);
  } catch (err) {
    logger.error("exportDocx error", { error: err.message });
    return res.status(500).json({ success: false, message: "Failed to generate DOCX resume." });
  }
};

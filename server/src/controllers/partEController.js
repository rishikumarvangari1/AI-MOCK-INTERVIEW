const Resume = require("../models/resume");
const Interview = require("../models/Interview");
const StarStory = require("../models/StarStory");
const MistakeItem = require("../models/MistakeItem");
const ReferralContact = require("../models/ReferralContact");
const CertificationItem = require("../models/CertificationItem");
const ContentFeedback = require("../models/ContentFeedback");
const {
  matchResumeToJd,
  computeTopicMastery,
  computeOfferComparison,
  checkStarStory,
} = require("../services/partEService");
const logger = require("../utils/logger");

const CURATED_RESOURCES = [
  { id: "res-mdn-js", title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", type: "docs", skill: "javascript", level: "beginner", free: true },
  { id: "res-py-docs", title: "Official Python 3 Tutorial", url: "https://docs.python.org/3/tutorial/", type: "docs", skill: "python", level: "beginner", free: true },
  { id: "res-ts-docs", title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", type: "docs", skill: "typescript", level: "intermediate", free: true },
  { id: "res-pg-docs", title: "PostgreSQL Official Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", type: "docs", skill: "sql", level: "beginner", free: true },
  { id: "res-react-docs", title: "React Official Documentation", url: "https://react.dev/learn", type: "docs", skill: "react", level: "beginner", free: true },
];

const EMAIL_DRAFT_TEMPLATES = [
  {
    id: "thank-you",
    title: "Post-Interview Thank You",
    subject: "Thank you — [Role Title] interview",
    body: "Hi [Interviewer Name],\n\nThank you for speaking with me today about the [Role Title] role at [Company Name]. I especially enjoyed discussing [Topic Discussed].\n\nBest regards,\n[Your Name]",
  },
  {
    id: "follow-up",
    title: "Polite Status Follow-Up",
    subject: "Following up on [Role Title] application",
    body: "Hi [Recruiter Name],\n\nI hope you are well. I wanted to kindly follow up on my application for [Role Title] submitted on [Date]. Please let me know if any additional information would be helpful.\n\nBest regards,\n[Your Name]",
  },
  {
    id: "referral-request",
    title: "Referral Request",
    subject: "Quick question regarding [Role Title] at [Company Name]",
    body: "Hi [Contact Name],\n\nI noticed [Company Name] has an opening for [Role Title]. Given my experience with [Your Key Skill], I would appreciate any advice you have—or a referral if you feel comfortable.\n\nThank you,\n[Your Name]",
  },
];

exports.CURATED_RESOURCES = CURATED_RESOURCES;

// POST /api/part-e/match (F51)
exports.matchJd = async (req, res) => {
  try {
    const jdText = String(req.body?.jdText || "").trim();
    if (jdText.length < 20 || jdText.length > 15000) {
      return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "Job description must be between 20 and 15,000 characters." });
    }
    let resumeText = String(req.body?.resumeText || "").trim();
    let detectedSkills = [];
    if (!resumeText) {
      const resume = await Resume.findOne({ userId: req.user.id }).sort({ isActive: -1, updatedAt: -1 }).lean();
      if (!resume) {
        return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Upload a resume first or paste resume text." });
      }
      resumeText = resume.resumeText || "";
      detectedSkills = resume.parsed?.skills || [];
    }
    const result = matchResumeToJd({ resumeText, detectedSkills, jdText });
    return res.status(200).json({ success: true, match: result });
  } catch (error) {
    logger.error("part_e_match_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to match job description." });
  }
};

// STAR Stories (F53)
exports.listStories = async (req, res) => {
  try {
    const stories = await StarStory.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(50).lean();
    return res.status(200).json({
      success: true,
      stories: stories.map((s) => ({ ...s, checklist: checkStarStory(s) })),
    });
  } catch (error) {
    logger.error("stories_list_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to load STAR stories." });
  }
};

exports.createStory = async (req, res) => {
  try {
    const title = String(req.body?.title || "").trim().slice(0, 140);
    if (!title) {
      return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "Story title is required." });
    }
    const story = await StarStory.create({
      userId: req.user.id,
      title,
      situation: String(req.body?.situation || "").slice(0, 1500),
      task: String(req.body?.task || "").slice(0, 1500),
      action: String(req.body?.action || "").slice(0, 2000),
      result: String(req.body?.result || "").slice(0, 1500),
      tags: Array.isArray(req.body?.tags) ? req.body.tags.slice(0, 8).map((t) => String(t).trim()) : [],
    });
    return res.status(201).json({ success: true, story, checklist: checkStarStory(story) });
  } catch (error) {
    logger.error("stories_create_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to save STAR story." });
  }
};

exports.deleteStory = async (req, res) => {
  try {
    const deleted = await StarStory.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Story not found." });
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("stories_delete_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to delete story." });
  }
};

// POST /api/part-e/offer-compare (F54)
exports.compareOffers = async (req, res) => {
  const offers = Array.isArray(req.body?.offers) ? req.body.offers.slice(0, 6) : [];
  if (offers.length < 1) {
    return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "Provide at least 1 offer to compare." });
  }
  const results = computeOfferComparison(offers, req.body?.weights || {});
  return res.status(200).json({
    success: true,
    results,
    disclaimer: "This is a simple arithmetic calculator using only your entered numbers. It is not tax, legal, or financial advice.",
  });
};

// GET /api/part-e/mastery (F69)
exports.getMastery = async (req, res) => {
  try {
    const interviews = await Interview.find({ userId: req.user.id, isComplete: true })
      .select("domain score createdAt")
      .lean();
    const mastery = computeTopicMastery(interviews);
    return res.status(200).json({
      success: true,
      mastery,
      formula: "EWMA (alpha=0.3) with 45-day exponential recency decay. Guidance for practice only, not a hiring prediction.",
    });
  } catch (error) {
    logger.error("mastery_fetch_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to compute topic mastery." });
  }
};

// Mistake Notebook (F60)
exports.listMistakes = async (req, res) => {
  try {
    const items = await MistakeItem.find({ userId: req.user.id }).sort({ graduated: 1, updatedAt: -1 }).limit(100).lean();
    return res.status(200).json({ success: true, items });
  } catch (error) {
    logger.error("mistakes_list_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to load mistake notebook." });
  }
};

exports.addMistake = async (req, res) => {
  try {
    const topic = String(req.body?.topic || "General").trim().slice(0, 100);
    const question = String(req.body?.question || "").trim().slice(0, 1000);
    if (!question) return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "question is required" });
    const item = await MistakeItem.create({
      userId: req.user.id,
      topic,
      question,
      userAttempt: String(req.body?.userAttempt || "").slice(0, 2000),
      explanation: String(req.body?.explanation || "").slice(0, 2000),
    });
    return res.status(201).json({ success: true, item });
  } catch (error) {
    logger.error("mistakes_add_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to add mistake." });
  }
};

exports.practiceMistake = async (req, res) => {
  try {
    const item = await MistakeItem.findOne({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Mistake item not found." });
    const today = new Date().toISOString().slice(0, 10);
    if (item.lastGoodDate !== today) {
      item.goodDaysCount = (item.goodDaysCount || 0) + 1;
      item.lastGoodDate = today;
      if (item.goodDaysCount >= 2) item.graduated = true;
      await item.save();
    }
    return res.status(200).json({ success: true, item });
  } catch (error) {
    logger.error("mistakes_practice_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to update mistake." });
  }
};

exports.deleteMistake = async (req, res) => {
  try {
    const deleted = await MistakeItem.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Mistake item not found." });
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("mistakes_delete_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to delete mistake." });
  }
};

// Networking & Referral Contacts (F67)
exports.listContacts = async (req, res) => {
  try {
    const contacts = await ReferralContact.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(100).lean();
    return res.status(200).json({ success: true, contacts });
  } catch (error) {
    logger.error("contacts_list_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to load contacts." });
  }
};

exports.createContact = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 120);
    if (!name) return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "Contact name is required." });
    const contact = await ReferralContact.create({
      userId: req.user.id,
      name,
      company: String(req.body?.company || "").slice(0, 120),
      role: String(req.body?.role || "").slice(0, 120),
      relationship: String(req.body?.relationship || "").slice(0, 120),
      nextFollowUp: String(req.body?.nextFollowUp || "").slice(0, 30),
      notes: String(req.body?.notes || "").slice(0, 800),
    });
    return res.status(201).json({ success: true, contact });
  } catch (error) {
    logger.error("contacts_create_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to save contact." });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const deleted = await ReferralContact.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Contact not found." });
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("contacts_delete_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to delete contact." });
  }
};

// Certifications (F68)
exports.listCertifications = async (req, res) => {
  try {
    const items = await CertificationItem.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(100).lean();
    return res.status(200).json({ success: true, items });
  } catch (error) {
    logger.error("certs_list_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to load certifications." });
  }
};

exports.createCertification = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 160);
    if (!name) return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "Certification name is required." });
    const item = await CertificationItem.create({
      userId: req.user.id,
      name,
      provider: String(req.body?.provider || "").slice(0, 120),
      status: ["planned", "in_progress", "completed"].includes(req.body?.status) ? req.body.status : "planned",
      targetDate: String(req.body?.targetDate || "").slice(0, 30),
      hours: Math.max(0, Math.min(2000, Number(req.body?.hours) || 0)),
      notes: String(req.body?.notes || "").slice(0, 600),
    });
    return res.status(201).json({ success: true, item });
  } catch (error) {
    logger.error("certs_create_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to save certification." });
  }
};

exports.deleteCertification = async (req, res) => {
  try {
    const deleted = await CertificationItem.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Certification not found." });
    return res.status(200).json({ success: true, deletedId: String(deleted._id) });
  } catch (error) {
    logger.error("certs_delete_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to delete certification." });
  }
};

// Content Feedback (F70)
exports.submitContentFeedback = async (req, res) => {
  try {
    const { entityType, entityId, vote, reason = "" } = req.body || {};
    if (!["question", "lesson", "explanation"].includes(entityType) || !entityId || !["up", "down"].includes(vote)) {
      return res.status(400).json({ success: false, code: "VALIDATION_FAILED", message: "entityType, entityId, and vote (up/down) required." });
    }
    const item = await ContentFeedback.create({
      userId: req.user.id,
      entityType,
      entityId: String(entityId).slice(0, 120),
      vote,
      reason: String(reason).slice(0, 400),
    });
    return res.status(201).json({ success: true, id: String(item._id) });
  } catch (error) {
    logger.error("content_feedback_failed", { error });
    return res.status(500).json({ success: false, code: "INTERNAL", message: "Unable to save content feedback." });
  }
};

exports.getResources = (_req, res) => {
  return res.status(200).json({ success: true, resources: CURATED_RESOURCES });
};

exports.getTemplates = (_req, res) => {
  return res.status(200).json({ success: true, templates: EMAIL_DRAFT_TEMPLATES });
};

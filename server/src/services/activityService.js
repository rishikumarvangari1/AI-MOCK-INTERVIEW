const crypto = require("node:crypto");
const Activity = require("../models/Activity");
const logger = require("../utils/logger");

function hashIp(req) {
  const rawIp =
    (req?.headers?.["x-forwarded-for"] || "").toString().split(",")[0].trim() ||
    req?.ip ||
    req?.socket?.remoteAddress ||
    "";
  if (!rawIp) return "";
  return crypto.createHash("sha256").update(rawIp).digest("hex").slice(0, 16);
}

function safeUserAgent(req) {
  const ua = req?.headers?.["user-agent"];
  if (typeof ua !== "string") return "";
  return ua.trim().slice(0, 160);
}

/**
 * Append-only user activity & audit trail logger.
 * Never stores passwords, tokens, or full resume text.
 */
async function recordActivity({ userId, type, title, detail = "", href = "/dashboard", req = null }) {
  if (!userId || !type || !title) return null;
  try {
    return await Activity.create({
      userId,
      type,
      title: String(title).slice(0, 140),
      detail: String(detail || "").slice(0, 280),
      href: String(href || "/dashboard"),
      ipHash: req ? hashIp(req) : "",
      userAgent: req ? safeUserAgent(req) : "",
    });
  } catch (err) {
    logger.warn("activity_record_failed", { type, message: err?.message });
    return null;
  }
}

module.exports = {
  recordActivity,
};

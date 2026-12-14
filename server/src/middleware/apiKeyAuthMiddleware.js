const crypto = require("node:crypto");
const PartFApiKey = require("../models/PartFApiKey");
const logger = require("../utils/logger");

module.exports = async function apiKeyAuthMiddleware(req, res, next) {
  const rawToken =
    typeof req.headers["x-api-key"] === "string"
      ? req.headers["x-api-key"].trim()
      : "";

  if (!rawToken) {
    return res.status(401).json({
      success: false,
      code: "API_KEY_REQUIRED",
      message: "A read-only API key is required",
      requestId: req.requestId,
    });
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  try {
    const key = await PartFApiKey.findOne({ tokenHash })
      .select("userId")
      .lean();

    if (!key) {
      return res.status(401).json({
        success: false,
        code: "INVALID_API_KEY",
        message: "API key is invalid or has been revoked",
        requestId: req.requestId,
      });
    }

    const userId = String(key.userId);
    req.user = { id: userId, _id: userId, role: "student", apiKey: true };
    return next();
  } catch (error) {
    logger.error("api_key_auth_failed", {
      requestId: req.requestId,
      error,
    });
    return res.status(500).json({
      success: false,
      code: "API_KEY_AUTH_FAILED",
      message: "Unable to authenticate API key",
      requestId: req.requestId,
    });
  }
};

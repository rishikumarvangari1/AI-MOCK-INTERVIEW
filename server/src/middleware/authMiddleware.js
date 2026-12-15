const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const { isWeakJwtSecret } = require("../config/env");

function extractCookieToken(cookieHeader, cookieName = "auth_token") {
  if (!cookieHeader || typeof cookieHeader !== "string") return "";
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === cookieName) {
      try {
        return decodeURIComponent(pair.slice(idx + 1).trim());
      } catch {
        return pair.slice(idx + 1).trim();
      }
    }
  }
  return "";
}

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    let token = "";

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else {
      token = extractCookieToken(req.headers.cookie, "auth_token");
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Authentication token required",
        requestId: req.requestId,
      });
    }

    const secret = (process.env.JWT_SECRET || "").trim();
    const isProd = process.env.NODE_ENV === "production";
    if (!secret || isWeakJwtSecret(secret, isProd)) {
      return res.status(503).json({
        success: false,
        code: "AUTH_MISCONFIGURED",
        message: "Authentication service is not configured",
        requestId: req.requestId,
      });
    }

    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    const userId = String(decoded.id);
    let resolvedRole = decoded.role || "student";

    if (
      mongoose.connection.readyState === 1 &&
      decoded.tv !== undefined &&
      mongoose.isValidObjectId(userId)
    ) {
      const dbUser = await User.findById(userId).select("tokenVersion role").lean();
      if (!dbUser || (dbUser.tokenVersion || 0) !== Number(decoded.tv)) {
        return res.status(401).json({
          success: false,
          code: "TOKEN_REVOKED",
          message: "Session has been invalidated. Please sign in again.",
          requestId: req.requestId,
        });
      }
      if (dbUser.role) {
        resolvedRole = dbUser.role;
      }
    }

    req.user = {
      id: userId,
      _id: userId,
      role: resolvedRole,
    };

    return next();
  } catch {
    return res.status(401).json({
      success: false,
      code: "INVALID_TOKEN",
      message: "Invalid or expired token",
      requestId: req.requestId,
    });
  }
};

module.exports = authMiddleware;

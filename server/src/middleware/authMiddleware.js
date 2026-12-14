const jwt = require("jsonwebtoken");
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

const authMiddleware = (req, res, next) => {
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

    const decoded = jwt.verify(token, secret);
    const userId = String(decoded.id);

    req.user = {
      id: userId,
      _id: userId,
      role: decoded.role || "student",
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

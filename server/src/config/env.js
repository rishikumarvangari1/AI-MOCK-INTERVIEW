const PLACEHOLDER_PATTERN = /<[^>]+>/;
const PLACEHOLDER_PHRASES = [
  /^your[_-]/i,
  /_here$/i,
  /^replace[_-]/i,
  /^change[_-]?me/i,
  /^example[_-]/i,
  /^insert[_-]/i,
  /^put[_-]/i,
  /your_super_secret_jwt_key/i,
  /your_gemini_api_key/i,
  /your_groq_api_key/i,
  /your_openrouter_api_key/i,
];

const WEAK_JWT_SECRETS = new Set([
  "secret",
  "jwt_secret",
  "jwt-secret",
  "mysecret",
  "my-secret",
  "supersecret",
  "super_secret",
  "changeme",
  "password",
  "default",
  "default_secret",
  "dev_secret",
  "dev-secret",
  "development_secret",
  "1234567890123456",
  "0000000000000000",
]);

function isPlaceholderValue(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_PATTERN.test(trimmed)) return true;
  return PLACEHOLDER_PHRASES.some((pattern) => pattern.test(trimmed));
}

function isWeakJwtSecret(secret, isProduction = false) {
  if (!secret || typeof secret !== "string") return true;
  const trimmed = secret.trim();
  const minLength = isProduction ? 32 : 16;
  if (trimmed.length < minLength) return true;
  if (isPlaceholderValue(trimmed)) return true;
  if (WEAK_JWT_SECRETS.has(trimmed.toLowerCase())) return true;
  if (new Set(trimmed).size < 6) return true;
  return false;
}

function parseCorsOrigins(raw) {
  if (!raw || typeof raw !== "string") {
    return ["http://localhost:3000", "http://127.0.0.1:3000"];
  }

  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function getConfig() {
  const port = Number(process.env.PORT || 5000);
  const nodeEnv = process.env.NODE_ENV || "development";
  const aiPrimaryProvider = (
    process.env.AI_PROVIDER_PRIMARY || "gemini"
  )
    .trim()
    .toLowerCase();

  const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").trim();
  const frontendUrl = (process.env.FRONTEND_URL || clientUrl).trim().replace(/\/+$/, "");
  const corsRaw = process.env.CORS_ORIGIN || process.env.CLIENT_URL || "http://localhost:3000,http://127.0.0.1:3000";
  const mergedCors = Array.from(
    new Set([
      ...parseCorsOrigins(corsRaw).map((o) => o.replace(/\/+$/, "")),
      ...(clientUrl ? [clientUrl.replace(/\/+$/, "")] : []),
      ...(frontendUrl ? [frontendUrl] : []),
    ])
  );
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  return {
    port: Number.isFinite(port) && port > 0 ? port : 5000,
    nodeEnv,
    isProduction: nodeEnv === "production",
    corsOrigins: mergedCors,
    clientUrl,
    frontendUrl,
    mongoUri: (process.env.MONGO_URI || "").trim(),
    jwtSecret: (process.env.JWT_SECRET || "").trim(),
    aiPrimaryProvider:
      aiPrimaryProvider === "groq"
        ? "groq"
        : aiPrimaryProvider === "openrouter"
          ? "openrouter"
          : "gemini",
    geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
    geminiModel: (process.env.GEMINI_MODEL || "gemini-flash-lite-latest").trim(),
    groqApiKey: (process.env.GROQ_API_KEY || "").trim(),
    groqModel: (process.env.GROQ_MODEL || "openai/gpt-oss-20b").trim(),
    openrouterApiKey: (process.env.OPENROUTER_API_KEY || "").trim(),
    openrouterModel: (process.env.OPENROUTER_MODEL || "liquid/lfm-3-1.7b:free").trim(),
    smtpHost: (process.env.SMTP_HOST || "").trim(),
    smtpPort: Number.isFinite(smtpPort) && smtpPort > 0 ? smtpPort : 587,
    smtpUser: (process.env.SMTP_USER || process.env.SMTP_USERNAME || "").trim(),
    smtpPassword: (process.env.SMTP_PASSWORD || "").trim(),
    smtpFrom: (process.env.SMTP_FROM || "").trim(),
    smtpFromName: (process.env.SMTP_FROM_NAME || "AI Mock Interview").trim(),
    emailApiUrl: (process.env.EMAIL_API_URL || "").trim(),
    emailApiSecret: (process.env.EMAIL_API_SECRET || "").trim(),
  };
}

function validateConfig(options = {}) {
  const { requireDatabase = true } = options;
  const config = getConfig();
  const errors = [];
  const warnings = [];

  if (requireDatabase) {
    if (!config.mongoUri) {
      errors.push(
        "MONGO_URI is missing in server/.env. See server/.env.example for the expected format."
      );
    } else if (isPlaceholderValue(config.mongoUri)) {
      errors.push(
        "MONGO_URI in server/.env still contains placeholder tokens (<...>). Replace them with your actual MongoDB credentials and host."
      );
    } else if (!extractMongoDatabaseName(config.mongoUri)) {
      warnings.push(
        "MONGO_URI does not specify an explicit database name before '?'; MongoDB will default to 'test'."
      );
    }
  }

  const minJwtLength = config.isProduction ? 32 : 16;
  if (!config.jwtSecret) {
    errors.push("JWT_SECRET is missing in server/.env.");
  } else if (isPlaceholderValue(config.jwtSecret)) {
    errors.push("JWT_SECRET in server/.env still contains a placeholder value. Generate a cryptographically random secret.");
  } else if (config.jwtSecret.length < minJwtLength) {
    errors.push(
      `JWT_SECRET is too short (minimum ${minJwtLength} characters${config.isProduction ? " in production" : ""}) in server/.env.`
    );
  } else if (isWeakJwtSecret(config.jwtSecret, config.isProduction)) {
    errors.push(
      "JWT_SECRET in server/.env is too weak or uses a default value. Use a strong random secret."
    );
  }

  const hasGemini =
    Boolean(config.geminiApiKey) &&
    !isPlaceholderValue(config.geminiApiKey);
  const hasGroq =
    Boolean(config.groqApiKey) &&
    !isPlaceholderValue(config.groqApiKey);
  const hasOpenRouter =
    Boolean(config.openrouterApiKey) &&
    !isPlaceholderValue(config.openrouterApiKey);

  if (!hasGemini && !hasGroq && !hasOpenRouter) {
    warnings.push(
      "No external AI API key (GEMINI_API_KEY, GROQ_API_KEY, or OPENROUTER_API_KEY) is configured. The system will use its built-in offline technical knowledge engine for interview Q&A."
    );
  }

  const hasSmtp =
    Boolean(config.smtpHost) &&
    Boolean(config.smtpUser) &&
    Boolean(config.smtpPassword) &&
    !isPlaceholderValue(config.smtpHost) &&
    !isPlaceholderValue(config.smtpUser) &&
    !isPlaceholderValue(config.smtpPassword);
  const hasAppsScript =
    Boolean(config.emailApiUrl) &&
    Boolean(config.emailApiSecret) &&
    !isPlaceholderValue(config.emailApiUrl) &&
    !isPlaceholderValue(config.emailApiSecret);
  const emailConfigured = hasSmtp || hasAppsScript;

  if (!emailConfigured) {
    warnings.push(
      "Email delivery is not configured (SMTP_HOST/SMTP_USER/SMTP_PASSWORD or EMAIL_API_URL/EMAIL_API_SECRET). Live password-reset email delivery requires valid email credentials."
    );
  }

  return {
    config,
    valid: errors.length === 0,
    errors,
    warnings,
    providers: {
      gemini: hasGemini,
      groq: hasGroq,
      openrouter: hasOpenRouter,
      primary: config.aiPrimaryProvider,
    },
    smtpConfigured: emailConfigured,
  };
}

function extractMongoDatabaseName(uri) {
  if (!uri || typeof uri !== "string") return "";
  const cleaned = uri.trim();
  const schemeIdx = cleaned.indexOf("://");
  const afterScheme = schemeIdx >= 0 ? cleaned.slice(schemeIdx + 3) : cleaned;
  const slashIdx = afterScheme.indexOf("/");
  if (slashIdx === -1) return "";
  return afterScheme.slice(slashIdx + 1).split("?")[0].trim();
}

module.exports = {
  getConfig,
  validateConfig,
  parseCorsOrigins,
  isPlaceholderValue,
  isWeakJwtSecret,
  extractMongoDatabaseName,
};

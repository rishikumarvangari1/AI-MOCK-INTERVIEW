# 01 — Integration & Dependency Map (`AI-MOCK-INTERVIEW`)

## External Integrations (`6` Active / Optional)
1. **MongoDB Atlas / Mongoose (`server/src/config/db.js`):** Primary persistence; falls back to `mongodb-memory-server` in non-production dev when `MONGO_URI` is unreachable.
2. **Google Gemini (`server/src/services/ai/gemini.service.js`):** Primary AI provider (`GEMINI_API_KEY`).
3. **Groq (`server/src/services/ai/groq.service.js` + `groq-sdk`):** Secondary AI failover (`GROQ_API_KEY`).
4. **OpenRouter (`server/src/services/ai/openrouter.service.js`):** Tertiary AI failover (`OPENROUTER_API_KEY`).
5. **SMTP / Google Apps Script Email (`server/src/services/emailService.js` + `nodemailer`):** Password reset & confirmation emails (`587` ↔ `465` fallback).
6. **Public GitHub API (`workspaceFeaturesRoutes.js`) & Optional Adzuna Jobs (`jobRoutes.js`):** SSRF-guarded GitHub repo review; optional job search provider.

## Data-Flow Traces Verified
- **Registration & Login:** `client` (`apiRequest` with `credentials: "include"` + `X-Requested-With`) → `authLimiter` → `authController` (`bcryptjs` + JWT `7d`) → `HttpOnly` `auth_token` cookie + `User` collection.
- **Password Reset:** `forgotPassword` → SHA-256 hashed token & 6-digit OTP (`15 min`, max `5` attempts) → `emailService` → `resetPassword` → password re-hashed & token invalidated.
- **Interview & Resume:** `startInterview` → `ai-provider.service.js` (or `fallback_bank`) → `Interview` doc → `answer` → `complete` (`evaluateCompleteInterview` + `buildStructuredReport`); `uploadResume` → `multer` (`5 MB` + traversal check) → `resumeParserService` → `Resume` doc.
- **Peer Challenge:** **NOT FOUND** (no peer challenge routes, models, or UI).

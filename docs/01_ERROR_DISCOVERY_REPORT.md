# 01 — Error Discovery Report (`AI-MOCK-INTERVIEW`)

## 1. Confirmed Bugs (Previously Fixed in Local Commits `ef6aef6`–`deb99d4`)
- `client/next.config.ts`: Build-time throw when `API_SERVER_URL` unset (fixed to warn + return `[]`).
- `server/src/config/env.js` & `db.js`: Silent default to `test` database when `MONGO_URI` omitted DB name (fixed with `extractMongoDatabaseName()` + pool/timeout config).
- `server/src/middleware/securityMiddleware.js`: Missing production `Strict-Transport-Security` header (fixed).
- `server/src/routes/resumeRoutes.js`: Missing path-traversal character check in `fileFilter` (fixed).

## 2. Open / Suspected Issues & Architectural Gaps (Read-Only Observation)
1. **Auto-modified `client/next-env.d.ts` (`git status`):** `next build` updated 2 lines in `client/next-env.d.ts` (minor untracked/unstaged noise).
2. **Adaptive Difficulty State Machine (`server/src/controllers/interviewcontroller.js` lines 812–865):** `adaptive` mode instructs the LLM via prompt text to adjust difficulty rather than tracking deterministic numeric difficulty transitions per answer.
3. **Missing Signup Email Verification (`authController.js`):** New accounts become active immediately on registration without verifying email ownership.
4. **Stateless JWT Session Revocation (`authMiddleware.js`):** Logging out clears the `HttpOnly` cookie, but an extracted Bearer JWT remains valid until its `7d` expiration (no token denylist/session table, no refresh-token rotation, no MFA).
5. **External Hosting / Live Credentials (`BLOCKED`):** Live Render health probe timed out after `15s`; live Gmail inbox & external AI keys are outside local verification.

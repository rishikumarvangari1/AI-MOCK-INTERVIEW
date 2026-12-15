# 02 — Backend Repair Report (`AI-MOCK-INTERVIEW`)

- **Framework:** Node.js + Express `^5.3.0` (`server/src/app.js`).
- **Changes Applied:**
  1. `server/src/config/env.js`: Added `extractMongoDatabaseName()` and `validateConfig()` warning when `MONGO_URI` omits an explicit database name.
  2. `server/src/middleware/securityMiddleware.js`: Enabled `Strict-Transport-Security` header in production.
  3. `server/src/routes/resumeRoutes.js`: Blocked path-traversal filenames (`..`, `/`, `\`, `\0`) in `multer` `fileFilter`.
  4. `server/src/services/interviewEvaluationEngine.js` & `server/src/controllers/interviewcontroller.js`: Implemented deterministic `computeNextAdaptiveDifficulty()` transitions (`beginner` ↔ `intermediate` ↔ `advanced`) persisted via `Interview.currentDifficulty`.
  5. `server/src/controllers/recruiterController.js` & `server/src/routes/recruiterRoutes.js`: Implemented `/api/recruiter/*` screening lifecycle with `authMiddleware` + `userId` ownership.
  6. `server/src/controllers/challengeController.js` & `server/src/routes/challengeRoutes.js`: Implemented `/api/challenges/*` multi-user challenge creation, invite-code validation, scoring, ranking, and leaderboard.
- **Verification:** `server` `npm test` → **131 / 131 PASS** across **19 suites** (`0` failed, `0` skipped).

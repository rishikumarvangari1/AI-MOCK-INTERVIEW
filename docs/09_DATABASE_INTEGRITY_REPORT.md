# 09 — Database Integrity & Persistence Report

## MongoDB Configuration & Schema Safeguards
- **Connection & Startup Safety (`server/src/config/env.js`, `db.js`):** Enforces explicit database name in `MONGO_URI` (`extractMongoDatabaseName()`), configures connection pooling & timeouts, and exposes health readiness cleanly without printing credentials.
- **Unique Indexes & Concurrency (`User.js`):** Unique `email` index catches concurrent duplicate registration races (`11000` -> `409 USER_EXISTS`), verified in `prompt3_security_adversarial.test.js`.
- **Validation & Error Mapping (`securityMiddleware.js`):** `CastError` -> `400 INVALID_ID`, `ValidationError` -> `400 VALIDATION_ERROR`, duplicate key `11000` -> `409 DUPLICATE_RECORD`.
- **Ownership & Retention:** Interviews, Resumes, RecruiterSessions, PeerChallenges, and Activities are scoped by `userId`; `DELETE /api/profile` removes user account data and associated `Activity` records (`e2e_journeys.test.js`).
- **Live Atlas Safeguard:** Production MongoDB Atlas was NOT modified or reset (`MongoMemoryServer` and earlier local Docker `mongo:7` were used exclusively).

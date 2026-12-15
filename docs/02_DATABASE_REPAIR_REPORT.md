# 02 — Database Repair Report (`AI-MOCK-INTERVIEW`)

- **Changes Applied:**
  1. `server/src/config/db.js`: Configured `maxPoolSize: 10`, `minPoolSize: 1`, `socketTimeoutMS: 45000`, `connectTimeoutMS`, and `mongodb_default_test_database` warning if connected to `test`.
  2. `server/src/models/Interview.js`: Added backward-compatible `currentDifficulty` (`enum: ["beginner", "intermediate", "advanced"]`, default `"intermediate"`).
  3. `server/src/models/RecruiterSession.js`: Added `RecruiterSession` schema indexed by `{ userId: 1, createdAt: -1 }`.
  4. `server/src/models/PeerChallenge.js`: Added `PeerChallenge` schema with unique `inviteCode` index and `{ "participants.userId": 1, createdAt: -1 }` index.
- **Verification:** Tested insert, query, update, duplicate rejection, and cross-user isolation against isolated `MongoMemoryServer` in `e2e_journeys.test.js` (`8/8`) and `prompt2_advanced_features.test.js` (`3/3`). Live Atlas records preserved untouched.

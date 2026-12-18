# 04 — End-to-End Test Report (`AI-MOCK-INTERVIEW`)

- **Live Express + Real MongoDB 7 (`mongo:7` Docker container on `localhost:27018`, Express on `localhost:5055`):**
  - `LIVE_MONGO_SRV_UP=True` (`/api/health` → `database: "Connected"`)
  - Dual-account registration (`qa-a@example.com`, `qa-b@example.com`) → `201`
  - Dashboard summary (`GET /api/dashboard/summary`) → `LIVE_DASH_READY=True`
  - Interview start with empty external AI keys → `LIVE_IV_SOURCE=fallback_bank`
  - AI Recruiter Simulator (`start` → `answer` → `complete`) → `LIVE_REC_SCORE=65`
  - Peer Challenge Arena (`User A` create → `User B` join → both submit → leaderboard) → `LIVE_ARENA_STATUS=completed`, `LIVE_LEADERBOARD=2`
- **Automated Test Suites (`cd server; npm test`):** **135 / 135 PASS** across **20 suites** (`0` failed, `0` skipped), including `e2e_journeys.test.js` (`8/8`), `prompt2_advanced_features.test.js` (`3/3`), and `prompt3_security_adversarial.test.js` (`4/4`).

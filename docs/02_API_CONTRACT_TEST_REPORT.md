# 02 — API Contract Test Report (`AI-MOCK-INTERVIEW`)

- **Method:** Cross-checked all `client/` `/api/...` calls against mounted Express routes in `server/src/app.js` and tested end-to-end contracts in `server/tests/*.test.js`.
- **Newly Verified Contracts (`prompt2_advanced_features.test.js` & `e2e_journeys.test.js`):**
  - `POST /api/interviews/start` & `POST /api/interviews/:id/answer` → returns `currentDifficulty` and persists `level` transitions.
  - `POST /api/recruiter/start`, `POST /api/recruiter/:id/answer`, `POST /api/recruiter/:id/complete`, `GET /api/recruiter/history`, `GET /api/recruiter/:id` → `201`/`200` for owner, `404` for cross-user access.
  - `POST /api/challenges`, `GET /api/challenges`, `POST /api/challenges/:id/join`, `POST /api/challenges/:id/submit`, `GET /api/challenges/:id`, `GET /api/challenges/leaderboard` → `201`/`200` for authorized participants, `403` for unauthorized non-participants or invalid invite codes.
  - All `118+` client `/api/...` prefixes match mounted Express endpoints (`0` unmatched).

# 04 — User Journey Report (Journeys 1–12)

| Journey | Scope | Verification Evidence | Status |
| :---: | :--- | :--- | :---: |
| 1 | New Account (Register, Login, Dashboard, Logout, 401) | `e2e_journeys.test.js`, `auth_session_rate_limit.test.js`, live Mongo 7 run | **PASS** |
| 2 | Password Recovery (Token/OTP, Reset, Reuse Denied, Old Pass Denied) | `e2e_journeys.test.js`, `wave_upgrade.test.js`, `prompt3_security_adversarial.test.js` (live Gmail inbox external) | **PARTIAL (Gmail Inbox External)** |
| 3 | Interview Lifecycle (Create, Answer, Evaluate, Complete, Results, History) | `e2e_journeys.test.js`, `phase4.test.js`, live Mongo 7 run | **PASS** |
| 4 | Adaptive Interview (Strong ↑, Weak/Incomplete ↓, Persistence) | `prompt2_advanced_features.test.js` | **PASS** |
| 5 | Resume Upload, Parse, Tailored Interview, Traversal/Size Guards | `e2e_journeys.test.js`, `phase3.test.js` (`6/6`) | **PASS** |
| 6 | Placement Readiness & Career Milestones | `phase2.test.js` (`9/9`), `phase6_7.test.js`, `wave_upgrade.test.js` | **PASS** |
| 7 | AI Recruiter Simulator (`start` → `answer` → `complete` → `history`) | `prompt2_advanced_features.test.js`, live Mongo 7 run (`LIVE_REC_SCORE=65`) | **PASS** |
| 8 | Peer Challenge Arena (2 Accounts, Invite Code, Submit, Rank, Leaderboard) | `prompt2_advanced_features.test.js`, live Mongo 7 run (`LIVE_ARENA_STATUS=completed`) | **PASS** |
| 9 | Admin vs User RBAC & Cross-User Isolation | `phase6_7.test.js`, `prompt3_security_adversarial.test.js` | **PASS** |
| 10 | AI Provider Outage / Empty / Malformed JSON Recovery | `phase1.test.js`, `e2e_journeys.test.js` Journey 8, live `fallback_bank` | **PASS** |
| 11 | Responsive Website (`360px`–`1440px`) | Tailwind responsive grids verified in source & build; no Playwright viewport run | **PARTIAL (No Playwright)** |
| 12 | Browser & Network Failures (`408` timeout, `0` network, `401` reset, double-submit guard) | `client/lib/api.ts`, `dashboard/error.tsx`, `app/error.tsx` | **PASS (Code & Build)** |

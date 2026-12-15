# 01 — Test Coverage Gaps (`AI-MOCK-INTERVIEW`)

## Existing Verified Coverage
- **Backend (`npm test`):** `128 / 128` tests across `18` suites (`phase1`–`phase6_7`, `wave_upgrade`, `auth_session_rate_limit`, `csrf_protection`, `email_service`, `interview_question_count`, `live_interview_upgrade`, `master_upgrade`, `master_v2_features`, `part_d`–`part_h`, `partf_knowledge_base_mongo`, `partfg_persistence`, `profile_delete_activity`, `e2e_journeys`).
- **Load & Eval:** `smokeLoad.js` (`5,780` reqs, `p95=11ms`, `0` errors), `verifyDomains.js` (`50 × 3`), `runEval.js` (`30/30`).
- **Frontend:** `tsc --noEmit` (`0`), `eslint` (`0`), `next build --webpack` (`59/59`).

## Identified Coverage Gaps
1. **Frontend Automated Component / Browser E2E Tests:** No Jest/Vitest/Playwright test suite runs inside `client/` (frontend verification currently relies on TypeScript, ESLint, and Next.js production build checks).
2. **Live External Provider Integration Tests:** Gemini, Groq, OpenRouter, Atlas, and Gmail SMTP are tested via mocks/stubs/`MongoMemoryServer` locally; live-network integration tests depend on external credentials.
3. **Missing Modules (Out-of-Scope):** No tests exist for AI Recruiter Simulator, Peer Challenge Arena, MFA, or refresh-token rotation because those modules are not implemented.

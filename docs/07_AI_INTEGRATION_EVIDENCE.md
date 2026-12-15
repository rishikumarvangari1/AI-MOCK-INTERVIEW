# 07 — AI Integration Evidence (Mocked vs. Live External)

## 1. Automated Mocked & Offline Evidence (Verified After Final Edit)
- **Full Backend Test Suite (`cd server; npm test`):** **143 / 143 PASS** across **22 suites** (`0` failed, `0` cancelled, `0` skipped, `99,265.13 ms`).
  - Includes `tests/prompt7_ai_quality.test.js` (**6 / 6 PASS** — explicitly deterministic mocked provider & evaluation tests).
  - Includes `tests/prompt2_advanced_features.test.js` (**3 / 3 PASS** — Adaptive Engine, AI Recruiter Simulator, Peer Challenge Arena).
  - Includes `tests/live_interview_upgrade.test.js` & `tests/e2e_journeys.test.js` (weighted evaluation & `fallback_bank` recovery).
- **Golden & Red-Team Offline Eval (`cd server; npm run eval`):** **`30 / 30 PASSED`** (`Golden & Red-Team Eval (Mock/Offline)`).
- **Domain Verification (`cd server; npm run verify:domains`):** **PASSED** (`50 domains × 3 levels verified`).

## 2. Live External Provider Evidence
- **Gemini / Groq / OpenRouter Live API Calls:** **`BLOCKED`** — Real external provider API calls were not executed in this offline/sandboxed verification run to avoid external network dependency, quota consumption, or exposing live keys.

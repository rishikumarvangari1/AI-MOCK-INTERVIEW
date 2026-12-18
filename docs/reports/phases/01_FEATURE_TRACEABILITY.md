# 01 — Feature Traceability (`AI-MOCK-INTERVIEW`)

| # | Feature | Status | Primary Evidence |
| :---: | :--- | :---: | :--- |
| 1–4 | Registration, Signup, Login, Logout | **PASS** | `authController.js`, `User.js`, `client/app/register`, `client/app/login`, `auth_session_rate_limit.test.js`, `e2e_journeys.test.js` |
| 5–6 | Forgot Password & Password Reset | **PASS** | `authController.js`, `emailService.js`, `wave_upgrade.test.js`, `e2e_journeys.test.js` (Journey 5) |
| 7 | Email Verification on Signup | **NOT FOUND** | No signup email verification token/endpoint in `authController.js` or `User.js` |
| 8–9 | User Profile & Dashboard | **PASS** | `profileController.js`, `dashboardController.js`, `phase2.test.js` (`9/9`) |
| 10–12, 14–20 | Interview Creation, Config, AI QGen, HR/Tech/Coding/Behavioral, Eval, Completion, Results | **PASS** | `interviewcontroller.js`, `interviewEvaluationEngine.js`, `Interview.js`, `phase4.test.js`, `interview_question_count.test.js` |
| 13 | Adaptive Interviews | **PARTIAL** | `interviewcontroller.js` (`adaptive` mode prompts LLM to adjust difficulty; no deterministic numeric per-turn difficulty state machine) |
| 21–23 | Resume Upload, Parsing & JD Matching | **PASS** | `resumeRoutes.js`, `resumeController.js`, `resumeParserService.js`, `resumeScoringService.js`, `phase3.test.js` (`6/6`) |
| 24–25 | Interview History & Performance Analytics | **PASS** | `interviewcontroller.js`, `analyticsController.js`, `wave_upgrade.test.js` |
| 26 | Placement Readiness | **PARTIAL** | `dashboardController.js` (`readinessScore` 50/30/20 weighted formula), `careerController.js`; not a predictive employability model |
| 27 | AI Recruiter Simulator | **NOT FOUND** | No dedicated recruiter persona or salary/career-goal simulator; only `hr`/`behavioral` interview modes |
| 28 | Peer Challenge Arena | **NOT FOUND** | 0 matches for peer challenges, matchmaking, or leaderboards |
| 29–30 | Admin Dashboard & RBAC | **PASS** | `adminRoutes.js`, `adminController.js`, `requireRole("admin")`, `client/app/admin/page.tsx`, `phase6_7.test.js` |
| 31 | Notifications | **PASS** | `notificationController.js`, `Notification.js`, `phase6_7.test.js` |
| 32 | SMTP | **PARTIAL / BLOCKED (External)** | `emailService.js` (`6/6` unit tests in `email_service.test.js`), live Gmail inbox delivery external |
| 33 | AI Provider Fallback | **PASS** | `ai-provider.service.js` (`gemini` → `groq` → `openrouter` → `fallback_bank`), `eval` `30/30`, Journey 8 |
| 34 | Extended Features (Parts D–H, 50 Domains, Flashcards, Notes, Public Profile, Learning Lab) | **PASS** | `partDRoutes`–`partHRoutes`, `learningLabRoutes`, `verify:domains` (`50 × 3`), `part_d`–`part_h` tests |

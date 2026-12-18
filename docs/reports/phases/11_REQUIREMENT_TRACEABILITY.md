# 11 — Requirement Traceability Matrix (`AI-MOCK-INTERVIEW`)

Total Requirements: **25** | **PASS:** **20** (`80%`) | **FAIL:** **0** | **PARTIAL:** **2** | **BLOCKED:** **3** | **NOT VERIFIED:** **0**

| ID | Description | Frontend | Backend | Database / External | Test / Evidence | Status |
|---|---|---|---|---|---|---|
| `REQ-01` | Registration & Duplicate Prevention | `/register` | `POST /api/auth/register` | `User` (`bcrypt`, unique `email`) | `e2e_journeys.test.js`, `prompt3_security_adversarial.test.js` | **PASS** |
| `REQ-02` | Login & `HS256` JWT / `HttpOnly` Cookie | `/login` | `POST /api/auth/login`, `GET /me` | `User.comparePassword` | `prompt3_security_adversarial.test.js`, `prompt9_security_reliability.test.js` | **PASS** |
| `REQ-03` | Logout & Cookie Clearing | Header / Settings | `POST /api/auth/logout` | Clears `auth_token` cookie | `e2e_journeys.test.js` (Journey 6) | **PASS** |
| `REQ-04` | Profile CRUD, Consent, Export & Deletion | `/dashboard/profile` | `/api/profile/*` | `User`, cascading `Activity` delete | `phase2.test.js`, `e2e_journeys.test.js` | **PASS** |
| `REQ-05` | Authenticated Password Change | `/dashboard/settings` | `POST /api/auth/change-password` | Re-hashes `User.password` | `prompt6_feature_gaps.test.js` | **PASS** |
| `REQ-06` | Password Recovery (Token/OTP + SMTP) | `/forgot-password`, `/reset-password` | `authController.js` | SHA-256 token/OTP; live Gmail **BLOCKED** | `wave_upgrade.test.js`, `prompt3_security_adversarial.test.js` | **PARTIAL** |
| `REQ-07` | Interview Setup, 50 Domains & Modes | `/dashboard/interview` | `/api/domains`, `/interviews/start` | `Interview` (`50 × 3`, `<=20` Qs) | `verify:domains`, `phase1.test.js` | **PASS** |
| `REQ-08` | Autosave, Resume `?id=`, History & Delete | `/dashboard/interview`, `/history` | `PUT /answers`, `/complete`, `/history` | `Interview` | `phase4.test.js`, `live_interview_upgrade.test.js` | **PASS** |
| `REQ-09` | Weighted Answer Evaluation & Report | `/dashboard/interview` | `interviewEvaluationEngine.js` | `Interview.evaluations`, `report` | `live_interview_upgrade.test.js`, `prompt7_ai_quality.test.js` | **PASS** |
| `REQ-10` | Adaptive Interview Engine | `/dashboard/interview` | `computeNextAdaptiveDifficulty` | `Interview.currentDifficulty` | `prompt2_advanced_features.test.js`, `prompt7_ai_quality.test.js` | **PASS** |
| `REQ-11` | Placement Readiness & Roadmaps | `/dashboard`, `/career` | `dashboardController.js`, `careerController.js` | Stored interviews + resume + profile | `phase2.test.js`, `phase6_7.test.js`, `wave_upgrade.test.js` | **PASS** |
| `REQ-12` | AI Recruiter Simulator | `/dashboard/recruiter` | `/api/recruiter/*` | `RecruiterSession` | `prompt2_advanced_features.test.js` | **PASS** |
| `REQ-13` | Peer Challenge Arena | `/dashboard/arena` | `/api/challenges/*` | `PeerChallenge` | `prompt2_advanced_features.test.js` | **PASS** |
| `REQ-14` | Advanced Login Security & Headers | `/login`, global | `securityMiddleware.js` | Rate limits, CSRF, NoSQL guard | `csrf_cookie_auth.test.js`, `prompt9_security_reliability.test.js` | **PASS** |
| `REQ-15` | Backend RBAC & IDOR Prevention | `/admin`, protected routes | `requireRole("admin")` | `User.role`, `userId` checks | `phase6_7.test.js`, `prompt3_security_adversarial.test.js` | **PASS** |
| `REQ-16` | Resume Upload, Magic-Byte & Parse | `/dashboard/resume` | `POST /api/resume/upload` | `Resume` (`pdf`/`docx`/`txt`) | `phase3.test.js` | **PASS** |
| `REQ-17` | Resume Analysis, JD Match & Rewrites | `/dashboard/resume` | `/analyze`, `/match-jd`, `/rewrite` | `Resume.analysis`, TF-IDF | `phase3.test.js`, `part_e_features.test.js` | **PASS** |
| `REQ-18` | Analytics & Dashboard Accuracy | `/dashboard/analytics` | `/api/analytics/overview` | `Interview` & `Resume` metrics | `wave_upgrade.test.js`, `phase2.test.js` | **PASS** |
| `REQ-19` | Admin Console & Interview Monitoring | `/admin` | `/api/admin/*` | `User`, `Interview`, `AdminAuditLog` | `phase6_7.test.js`, `prompt6_feature_gaps.test.js` | **PASS** |
| `REQ-20` | AI Resilience, Timeout & `fallback_bank` | `/dashboard/interview` | `ai-provider.service.js` | `questionBank.js` | `prompt7_ai_quality.test.js`, `e2e_journeys.test.js` | **PASS** |
| `REQ-21` | Live External AI APIs (Gemini/Groq/OR) | N/A | `gemini/groq/openrouter.service.js` | External HTTPS APIs | Offline / no live external calls | **BLOCKED** |
| `REQ-22` | Networked Dependency Audit (`npm audit`) | `client/package.json` | `server/package.json` | npm registry API | `ENOTFOUND registry.npmjs.org` in sandbox | **BLOCKED** |
| `REQ-23` | Frontend Typecheck, Lint & Production Build | `client/` | `tsc`, `eslint`, `next build` | `61 / 61` routes | `task-2452` (`exit 0`) | **PASS** |
| `REQ-24` | Real Browser E2E & Pixel Responsive | `client/` | `next start` / Playwright | Playwright not installed | Earlier `next start` `14/14` `HTTP 200`; no Playwright | **PARTIAL** |
| `REQ-25` | Live Production Deployment Verification | `render.yaml` | Live Render/Vercel/Atlas | Production environment | Excluded per strict non-destructive rules | **BLOCKED** |

# Feature Status — AI-MOCK-INTERVIEW

| Area | Status | Verification Evidence |
| :--- | :---: | :--- |
| Authentication, Cookies, CSRF, Rate Limiting & Password Reset | **PASS** | `phase1.test.js`, `auth_session_rate_limit.test.js`, `csrf_protection.test.js`, `wave_upgrade.test.js`, `e2e_journeys.test.js` |
| Profile, Consent, Export, Activity & Dashboard Summary | **PASS** | `phase2.test.js` (`9/9`), `profile_delete_activity.test.js`, `e2e_journeys.test.js` |
| 50 Domains × 3 Difficulty Levels | **PASS** | `npm run verify:domains` (`50 × 3` verified) |
| Interview Engine, 20-Question Bounds, Evaluation & Reports | **PASS** | `phase4.test.js`, `interview_question_count.test.js`, `live_interview_upgrade.test.js`, `e2e_journeys.test.js` |
| AI Provider Failover (Gemini → Groq → OpenRouter → Fallback Bank) | **PASS** | `phase1.test.js`, `npm run eval` (`30/30`), `e2e_journeys.test.js` (Journey 8) |
| Resume Upload, Parsing, ATS, JD Match, Rewrite & History | **PASS** | `phase3.test.js` (`6/6`), `e2e_journeys.test.js` (Journey 3) |
| Career, Jobs, Builder, Notifications, Analytics & Admin RBAC | **PASS** | `phase6_7.test.js`, `wave_upgrade.test.js` |
| Parts D, E, F, G, H Extensions | **PASS** | `part_d_features.test.js`, `part_e_features.test.js`, `part_f_features.test.js`, `part_g_features.test.js`, `part_h_features.test.js`, `part_h_ops.test.js` |
| Live External Atlas / Vercel / Render / Live Gmail Inbox | **BLOCKED (External)** | Hosting dashboards & live Gmail inbox are external to this workspace |

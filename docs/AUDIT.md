# F0 READ-ONLY AUDIT — AI-MOCK-INTERVIEW

- **Date:** 2026-12-06
- **Workspace:** `c:\Users\rishi\Downloads\AI-MOCK-INTERVIEW-main (1)\AI-MOCK-INTERVIEW-main`
- **Git Status:** No `.git` folder in this `Downloads` directory. External repo `C:\Users\rishi\AI-MOCK-INTERVIEW` exists on disk.

---

## 1. Registration Blocker Diagnosis (Section 1.1 Evidence)
1. **API URL Construction (`client/lib/api.ts` lines 3–5, 64–66):**
   `API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "")`. Calls `${API_BASE_URL}/api/auth/register` (adds `/api` once, strips trailing slash). If `NEXT_PUBLIC_API_URL` was unset during Vercel build, browser requests hit `http://localhost:5000` and fail.
2. **Build-Time Variable:** `NEXT_PUBLIC_API_URL` is baked in at `next build` time on Vercel. A **Redeploy** is required after setting it in Vercel Production env vars.
3. **CORS (`server/src/app.js` lines 39–56, `server/src/config/env.js`):**
   Merges `CORS_ORIGIN`, `CLIENT_URL`, and `FRONTEND_URL` (trailing slashes stripped). Render must have `CORS_ORIGIN=https://ai-mock-interview-lilac-omega.vercel.app` (or `CLIENT_URL`/`FRONTEND_URL` set to it). `OPTIONS` preflight is handled before auth middleware.
4. **Cold Start:** Timeout increased to `60_000` ms in `client/lib/api.ts` with a clear Render wake-up timeout message and `API_BASE_URL` diagnostic in network errors.
5. **Browser Evidence Still Needed:** Share Network `Fetch/XHR` Request URL, Method, Status, safe response body, and Console error from the live Vercel site (never share passwords, cookies, JWTs, or keys).

---

## 2. Feature Audit Table (F1–F30)

| ID | Feature | Status | Evidence (Files / Tests) | Risk / Next Step |
| :--- | :--- | :---: | :--- | :--- |
| **F1** | Modern AI-themed design | **C** | `client/app/globals.css`, `client/app/page.tsx` | Needs Lighthouse check + screenshots in `docs/screenshots/` |
| **F2** | Light & Dark theme (sun/moon) | **C** | `client/context/ThemeContext.tsx`, `client/app/login/page.css`, `globals.css` | Needs WCAG AA automated contrast script & profile persistence |
| **F3** | Dashboard | **C** | `client/app/dashboard/page.tsx`, `server/src/controllers/dashboardController.js` | Add Learning Lab progress & activity preview cards |
| **F4** | Domains 22 → 50 | **A** | `server/src/config/domains.js` (50), `client/lib/domains.ts`, `server/scripts/verifyDomains.js` | Verified 50 × 3 levels green |
| **F5** | AI Assistant | **A** | `client/components/AIAssistantWidget.tsx`, `server/src/routes/assistantRoutes.js` | Verified; add live-interview hint-lock test |
| **F6** | Resume Analyzer (TF-IDF, 3 charts) | **C** | `server/src/services/resumeScoringService.js`, `client/app/dashboard/resume/page.tsx` | Bar/Histogram/Pie wired; add accessible table fallback toggle |
| **F7** | Personalised Suggestions & Roadmap | **C** | `server/src/controllers/careerController.js`, `client/app/dashboard/roadmap/page.tsx` | Works; refine prerequisite ordering & re-analysis update |
| **F8** | Domain & Career Recommendations | **C** | `server/src/controllers/careerController.js`, `dashboard/resume/page.tsx` | Linked to `/dashboard/roadmap`; add Practice link |
| **F9** | Career Roadmap Learning + Excel | **C** | `client/app/dashboard/learning-lab/page.tsx`, `learningLabController.js` | Basic Excel checker & `.csv` live; Gate 4 needed for `ExcelJS`/`HyperFormula` `.xlsx` |
| **F10** | Practice Interviews (Preview, 20 Qs, Dedupe) | **C** | `InterviewWorkspace.tsx`, `interviewcontroller.js` (`/preview`) | Preview & 20 Qs wired; expand trigram Jaccard dedupe tests |
| **F11** | Live-Interview Experience | **C** | `client/components/InterviewWorkspace.tsx` | Timers, TTS/STT, autosave exist; add pre-interview checklist polish |
| **F12** | Career Paths Linked to Skills | **C** | `client/app/dashboard/career/page.tsx`, `dashboard/skills/page.tsx` | Link missing skills directly to Learning Lab lessons |
| **F13** | Job & Internship Search | **C** | `server/src/controllers/jobController.js` (`GET /api/jobs/search`) | Adzuna adapter wired; unconfigured state truthful |
| **F14** | Application Tracker | **C** | `server/src/controllers/jobController.js`, `client/app/dashboard/jobs/page.tsx` | CRUD + match score works; add Kanban view & CSV export |
| **F15** | Notifications | **C** | `server/src/controllers/notificationController.js`, `Navbar.tsx` | In-app works; wire optional email notifications with unsubscribe |
| **F16** | User Activity & Audit Trail | **A** | `Activity.js`, `activityService.js`, `client/app/dashboard/activity/page.tsx` | Append-only, IP-hashed, tested for user isolation |
| **F17** | SMTP Forgot/Reset Password | **B** | `emailService.js`, `authController.js` | `verify()` passed; live inbox delivery needs live test |
| **F18** | Usability & Accessibility | **C** | `not-found.tsx`, `error.tsx`, `globals.css` | Needs skip-link, accessibility settings panel, axe tests |
| **F19** | Preserve Everything | **A** | All 49/49 backend tests pass | Maintained across all edits |
| **F20** | Programming Language Learning Lab | **C** | `languageCatalog.js` (18 langs), `LessonProgress.js`, `learning-lab/page.tsx` | JS browser sandbox works; Gate 4 for Monaco/Pyodide/sql.js |
| **F21** | Resume Improvement Tips & Builder | **C** | `resumeController.js`, `dashboard/resume/builder/page.tsx` | Rewrite & builder exist; add PDF/DOCX export polish |
| **F22** | Interview History & Analytics | **C** | `dashboard/history/page.tsx`, `dashboard/analytics/page.tsx` | Works; add session comparison & PDF report download |
| **F23** | Flashcards (SM-2 Spaced Repetition) | **D** | Not implemented | Planned in P8 |
| **F24** | Study Planner & Reminders | **C** | `StudyPlanTask.js`, `dashboard/study-planner/page.tsx` | CRUD works; add `.ics` calendar export |
| **F25** | HR, Behavioural & Aptitude Practice | **C** | `interviewcontroller.js` supports `hr`/`behavioral` | Add standalone Aptitude module |
| **F26** | Project & GitHub Review | **D** | Not implemented | Planned in P8 (SSRF-safe GitHub API) |
| **F27** | Profile, Settings & Data Control | **A/C** | `profileController.js` (`/export`, `DELETE /`), `dashboard/profile/page.tsx` | Export & delete work; add change-password form |
| **F28** | Search, Help & Feedback | **C** | `faq/page.tsx`, `status/page.tsx`, `Feedback.js`, `contact/page.tsx` | Add global search shortcut |
| **F29** | Performance, Reliability & Cost | **C** | Rate limiters & timeouts in place | Add `/api/version`, catalog caching, usage limits |
| **F30** | Deployment, CI & Release | **C** | `docs/DEPLOYMENT.md`, `CHANGELOG.md` | Add GitHub Actions CI, secret scan, `scripts/smoke-live`, `docs/TESTING.md` |

---

## 3. Prioritised Plan (P0–P9)
- **P0 (Gate 1 Next Step):** Verify live Vercel + Render registration, confirm Atlas DB name (`test` vs `ai_interview`), rotate exposed secrets, add GitHub Actions CI + secret scanning (`F30`).
- **P1:** Live SMTP reset test (`scripts/send-test-email`), `/api/version` endpoint (`5.5`), `docs/TESTING.md`.
- **P2–P3:** Automated WCAG AA contrast check (`F2`), Lighthouse/accessibility pass (`F1`, `F18`).
- **P4–P5:** Trigram Jaccard dedupe & hint-lock tests (`F5`, `F10`), Resume accessible chart table fallback (`F6`).
- **P6:** Gate 4 approval for `ExcelJS`/`HyperFormula` (`.xlsx` workbook) and `Pyodide`/`sql.js`/Monaco (`F9.1`, `F20`).
- **P7–P8:** Kanban/CSV in Tracker (`F14`), Flashcards SM-2 (`F23`), `.ics` export (`F24`), GitHub Repo Review (`F26`), Global Search (`F28`).
- **P9:** Live end-to-end checklist (`C2`) & release verification.

# PROJECT STATE — AI-MOCK-INTERVIEW

- **Last Updated:** 2026-12-06
- **Workspace Path:** `c:\Users\rishi\Downloads\AI-MOCK-INTERVIEW-main (1)\AI-MOCK-INTERVIEW-main`
- **Git Branch / Commit:** No `.git` directory in this `Downloads` copy (external Git repo `https://github.com/rishikumarvangari1/AI-MOCK-INTERVIEW`, branch `main`, last known commit `0b3e71d` — verify/sync before pushing).

---

## 1. Architecture Summary
- **Frontend (`client/`):** Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript `^5`, Tailwind CSS `^4.3.3`, `chart.js` / `react-chartjs-2`. Shared API client in `client/lib/api.ts` (`credentials: "include"`, `timeoutMs: 60000`, `X-Requested-With: XMLHttpRequest`).
- **Backend (`server/`):** Node.js + Express `^5.3.0`, entry `server/src/index.js`, app `server/src/app.js`. Mounted routes: `/api/health`, `/api/domains`, `/api/auth`, `/api/profile`, `/api/dashboard`, `/api/interviews`, `/api/resume`, `/api/career`, `/api/jobs`, `/api/resume-builder`, `/api/notifications`, `/api/analytics`, `/api/assistant`, `/api/admin`, `/api/learning-lab`, `/api/workspace`, `/api/part-d`, `/api/part-e`, `/api/part-f`, `/api/part-g`, `/api/part-h`.
- **Database (MongoDB Atlas via Mongoose `^8.24.9`):** `User`, `Interview`, `Resume`, `BuiltResume`, `CareerPlan`, `JobApplication`, `Notification`, `Activity`, `AdminAuditLog`, `AssistantConversation`, `QuestionBankItem`, `LessonProgress`, `Bookmark`, `CompanyPrepPlan`, `SystemDesignAttempt`, `StudyPlanTask`, `Achievement`, `Feedback`, `Note`, `PublicProfile`, `Diagnostic`.
- **AI Layer (`server/src/services/ai/ai-provider.service.js`):** Gemini (primary) → Groq → OpenRouter failover, bounded retries, JSON extraction, offline fallback (`interviewEvaluationEngine.js`).

---

## 2. Environment Variable Names (Values Never Stored Here)
- **Backend (`server/.env`, template `server/.env.example`):**
  `PORT`, `NODE_ENV`, `JWT_SECRET`, `CLIENT_URL`, `FRONTEND_URL`, `CORS_ORIGIN`, `MONGO_URI`, `AI_PROVIDER_PRIMARY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, *(optional)* `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`.
- **Frontend (`client/.env.local`, template `client/.env.example`):**
  `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`.
- **Vercel / Render:** Must mirror production values in hosting dashboards (`NODE_ENV=production`, `CORS_ORIGIN=https://ai-mock-interview-lilac-omega.vercel.app`, `NEXT_PUBLIC_API_URL=https://ai-mock-interview-wox9.onrender.com`, plus redeploy Vercel after setting `NEXT_PUBLIC_API_URL`).

---

## 3. Audit Status Summary (F1–F30)
- **A (Implemented & Verified Locally):** F4 (50 domains + `verifyDomains.js`), F5 (AI Assistant), F16 (Activity Audit Trail + `/dashboard/activity`), F17 (SMTP reset + `verify()`), F19 (Existing features preserved), F23 (SM-2 Flashcards + CSV export), F26 (SSRF-safe Public GitHub Repo Review), F28 (Global Search, FAQ, Status, Feedback), `/api/version`, `docs/TESTING.md`, `.github/workflows/ci.yml`, `scripts/smokeLive.js`.
- **B (Implemented, Needs Live Vercel+Render Verification):** P0 Registration/CORS/Cold-start fix, Live Atlas & AI calls in production, Live Gmail inbox reset email.
- **C (Optional External Upgrades):** F9.1 (`ExcelJS`/`HyperFormula` `.xlsx` if approved via Gate 4), F20 (`Pyodide`/`sql.js`/Monaco if approved via Gate 4), F13 (live Adzuna vacancies if `ADZUNA_APP_ID`/`ADZUNA_APP_KEY` added).

---

## 4. Decisions & Gates
- **Approved & Implemented Locally (2026-12-06):** Parts A–C, Part D core & safety/eval/docs (`F31`–`F36`, `F38`, `F43`–`F44`, `F47`–`F50`), and Part E core (`F51`, `F53`–`F56`, `F60`, `F63`, `F66`–`F70`, `F72`, `F75`) verified locally (`57/57` backend tests, `30/30` evals, `50` domains, `tsc`, `eslint`, `next build --webpack`).
- **Pending (External / Deployment):** Syncing `AI-MOCK-INTERVIEW-main/` with GitHub (`main`), rotating previously exposed secrets, configuring Vercel/Render env vars, and running live smoke verification on Vercel & Render.

---

## 5. Known Bugs / Operational Notes
1. **Live Vercel Registration:** Needs Vercel `NEXT_PUBLIC_API_URL` + fresh Redeploy and Render `CORS_ORIGIN=https://ai-mock-interview-lilac-omega.vercel.app`.
2. **Atlas Database Name:** `MONGO_URI` currently connects to default `test` DB (confirm if intended or append `/ai_interview`).
3. **Secret Rotation Required:** Previous `server/.env` was in Git history — rotate MongoDB password, `JWT_SECRET`, Gemini/Groq/OpenRouter keys, and Gmail App Password.

---

## 6. Working Windows PowerShell Commands
- Backend 50-domain check: `cd AI-MOCK-INTERVIEW-main\server; npm run verify:domains` (`50` domains × 3 levels)
- Backend test suite: `cd AI-MOCK-INTERVIEW-main\server; npm test` (`75/75` passing across 14 suites)
- Backend load test (`F74`): `cd AI-MOCK-INTERVIEW-main\server; npm run test:load` (`12,510` reqs, `p95=6ms`, `0` errors)
- Backend AI safety & golden eval: `cd AI-MOCK-INTERVIEW-main\server; npm run eval` (`30/30` passing offline)
- Frontend TypeScript: `cd AI-MOCK-INTERVIEW-main\client; npx tsc --noEmit` (0 errors)
- Frontend ESLint: `cd AI-MOCK-INTERVIEW-main\client; npm run lint` (0 errors)
- Frontend Production Build: `cd AI-MOCK-INTERVIEW-main\client; npm run build -- --webpack` (`54/54` static pages + dynamic `/p/[slug]`)

---

## 7. Part E Implementation Status (F51–F75)
- **Implemented & Verified Locally:**
  - `F51` Resume vs JD Matcher (whole-token boundaries + TF-IDF)
  - `F53` Behavioural STAR Story Bank + checklist + MD export (`/dashboard/stories`)
  - `F54` Offer & Salary Comparison Calculator (`/dashboard/offer-calculator`)
  - `F55` Interview Day Readiness Checker (`/dashboard/career-tools`)
  - `F56` Curated Learning Resources + `scripts/checkLinks.js`
  - `F60` Mistake Notebook + 2-day graduation (`/dashboard/mistakes`)
  - `F63` Command Palette (`Ctrl/Cmd+K`)
  - `F66` Follow-Up & Thank-You Email Drafts
  - `F67` Private Referral Contacts & `F68` Certification Tracker APIs
  - `F69` Transparent EWMA Topic Mastery (`/dashboard/mastery`)
  - `F70` Content Feedback Loop (`/api/part-e/feedback`)
  - `F72` Feature Flags (`featureFlags.js`, surfaced on `/api/health`)
  - `F75` Legal & Trust Pages (`/privacy`, `/terms`, `/contact`, `/faq`, `/status`)

| ID | Feature | Effort | Dependencies |
| :--- | :--- | :---: | :--- |
| **F51** | Resume vs Job Description Matcher (TF-IDF + boundary rules) | **S** | F6 (`resumeScoringService.js`) |
| **F52** | System Design Practice (Text + Diagram JSON canvas) | **M** | Existing System Design page |
| **F53** | Behavioural Story Bank (STAR Library + MD export) | **S** | Auth, Profile |
| **F54** | Offer & Salary Comparison Calculator (user numbers only) | **S** | None (pure client/server math) |
| **F55** | Interview Day Readiness Checker (local mic/cam + checklist) | **S** | F14 (Application Tracker) |
| **F56** | Curated Learning Resources Library + Link Health (`check-links`) | **M** | F4 (50 domains) |
| **F57** | Project Idea Generator & Planner | **M** | F6, F26 (GitHub Review) |
| **F58** | Guided Mini-Projects in the Lab | **L** | F20 (Learning Lab), D3.8 |
| **F59** | "Explain It Another Way" Aids (Mermaid + analogies, cached) | **M** | F5/F20, XSS sanitization |
| **F60** | Mistake Notebook (auto-collect weak answers + 2-day graduation) | **M** | F10, F20 |
| **F61** | Quick Drills (5-Minute Mobile Mode) | **M** | F10, F23 (Flashcards) |
| **F62** | Read-Aloud & Learning Accessibility Tools | **S** | F18, SpeechSynthesis |
| **F63** | Command Palette (`Ctrl/Cmd+K`) & Shortcuts Dialog (`?`) | **S** | Global Search (`/dashboard/search`) |
| **F64** | Accent Colour Personalisation (6 AA-checked palettes) | **M** | F2 (Theme tokens) |
| **F65** | Print & Share-Friendly Reports (expiry share link + print CSS) | **M** | F6, F10, F30 |
| **F66** | Follow-Up & Thank-You Email Templates (drafts only) | **S** | F14 (Application Tracker) |
| **F67** | Networking & Referral Tracker (private) | **S** | F14 |
| **F68** | Certification & Course Tracker | **S** | Auth |
| **F69** | Transparent Mastery Estimate per Topic (EWMA + decay) | **S** | F10 (Interview history) |
| **F70** | Content Feedback Loop + `scripts/content-report` | **S** | F10, F20 |
| **F71** | Content Curation CLI (`--apply` + backup + dry-run) | **M** | F4, F10, F20 |
| **F72** | Feature Flags (`flags.*` in env/config + `/api/health`) | **S** | `env.js`, `app.js` |
| **F73** | Demo Mode (read-only sample data + permanent banner) | **M** | All core routes |
| **F74** | Load & Resilience Testing (`tests/load/` + `docs/PERF.md`) | **M** | Gate 4 (`autocannon`/`k6`) |
| **F75** | Legal & Trust Pages (Privacy, Terms, Cookie, AI Disclosure, A11y) | **S** | Existing `/privacy`, `/terms` |
| **E2–E4** | Seed Outlines, Route/Folder Standards, Fixtures (`tests/fixtures/`), Release Routine | **M** | P0–P9 |

---

## 8. Advanced backlog (Part F: F76–F105)

> **Status:** Design notes written and **Top 5 Free-Tier Features (`F78`, `F79`, `F88`, `F102`, `F105`) implemented & verified locally** behind `flags.*` (`server/src/config/featureFlags.js`), plus `F61`/`F62` Quick 5-Minute Drills & Read-Aloud. Remaining `F76–F105` items stay in backlog pending design-note approval.

| ID | Feature | Effort | Risk | Cost Impact | Dependencies |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **F76** | Personal Knowledge Base with Semantic Search (RAG) | **L** | medium | Free tier OK (MongoDB brute-force cosine fallback ≤ 2,000 chunks/user; Atlas Vector Search if available) | F38 (Notes), F10, AI embeddings adapter |
| **F77** | Semantic Global Search Upgrade | **M** | low | Free tier OK (static catalog embeddings script + keyword/edit-distance fallback) | F28 (Global Search) |
| **F78** | ATS Resume Simulator (Honest Version) | **M** | low | Free tier OK | F6 (Resume parser/scoring) |
| **F79** | Resume Tailoring Workshop per Application | **M** | medium | Free tier OK (uses existing AI provider quota) | F13/F14 (Jobs/Apps), F40, F51 |
| **F80** | Portfolio Website Generator (Static ZIP) | **M** | low | Free tier OK (client-side export) | Auth, Profile, F21 |
| **F81** | LaTeX and DOCX Resume Export | **M** | medium | Free tier OK (Gate 4 for `docx` pkg; print PDF) | F21 (Resume Builder) |
| **F82** | Code Visualiser (Step-Through Execution) | **L** | medium | Free tier OK (Web Worker; lazy Pyodide CDN) | F20 (Learning Lab), F-3.1 |
| **F83** | Algorithm and Data-Structure Visualiser | **L** | low | Free tier OK (client-side only) | F20 (Learning Lab) |
| **F84** | Big-O and Complexity Trainer | **M** | low | Free tier OK (client-side Web Worker) | F20 (Learning Lab) |
| **F85** | Data Analytics Lab (Pandas-Style in Browser) | **L** | high | Free tier OK (heavy Pyodide+pandas lazy CDN; explain-only fallback) | F20, F-3.1 |
| **F86** | Machine Learning Lab (Beginner, Browser) | **L** | high | Free tier OK (heavy Pyodide+sklearn lazy CDN; explain-only fallback) | F85, F-3.1 |
| **F87** | SQL Playground with Schema Explorer | **M** | medium | Free tier OK (client-side `sql.js` WASM; Gate 4) | F20 (Learning Lab) |
| **F88** | Regex Lab (Worker Timeout + Token Explainer) | **S** | low | Free tier OK (client-side Web Worker) | F20 (Learning Lab) |
| **F89** | Git and GitHub Practice Simulator | **L** | medium | Free tier OK (in-memory JS Git / Gate 4 `isomorphic-git`) | F20 (Learning Lab) |
| **F90** | Terminal and Linux Basics Simulator | **M** | low | Free tier OK (client-side simulated FS) | F20 (Learning Lab) |
| **F91** | REST API and HTTP Practice Lab | **M** | low | Free tier OK (backend `/sandbox` namespace + rate limit) | F20, Rate Limiter |
| **F92** | Debugging Practice ("Find the Bug") | **M** | low | Free tier OK | F20, D3.8 validator |
| **F93** | Code Review Practice | **M** | low | Free tier OK | F20 (Learning Lab) |
| **F94** | AI Code Feedback on User Solutions | **S** | low | Free tier OK (uses existing AI provider quota) | F20, F37, AI Provider |
| **F95** | Notebook-Style Workspace (`.ipynb` import/export) | **L** | high | Free tier OK (heavy browser runtime; size caps) | F20, F85, F87, F-3.1 |
| **F96** | Interview Recording Self-Review (Local Only) | **M** | low | Free tier OK (browser `MediaRecorder`, zero upload) | F34 (Voice transcript) |
| **F97** | Personal API Keys & Read-Only Export API | **M** | medium | Free tier OK | Auth, F10, F14, F38 |
| **F98** | Webhooks to User's Own Endpoints (Optional) | **M** | medium | Free tier OK | F-3.4 SSRF Fetcher, F100 |
| **F99** | Calendar Integration (ICS Feed, Optional OAuth) | **M** | medium | Free tier OK (Phase 1 ICS); Gate 4 for Google OAuth (Phase 2) | F14, F15/F24 |
| **F100** | Background Job Queue & Long-Running Tasks | **L** | medium | Free tier OK (MongoDB-backed worker loop); Paid if upgraded to managed Redis | MongoDB, F6/F10/F81 |
| **F101** | Real-Time Updates (SSE + Polling Fallback) | **M** | medium | Free tier OK (Render free-tier buffering may trigger polling fallback) | F100, F24 |
| **F102** | AI Cost, Usage and Quality Dashboard | **S** | low | Free tier OK | AI Provider, F48 (Eval) |
| **F103** | Semantic Response Cache for AI Calls | **M** | medium | Free tier OK (MongoDB TTL + hash/public-only cache) | AI Provider, F76/F77 |
| **F104** | Content Quality Pipeline for AI Material | **L** | medium | Free tier OK (consumes extra AI critic calls within quota) | F4, F10, F20, F71, D3.8 |
| **F105** | Learning Journey Timeline & Reflection Journal | **S** | low | Free tier OK | F10, F14, F16, F38 |

---

## 9. Backlog G (Part G: F106–F135)

> **Status:** Core Part G modes (`F106–F108`, `F110`, `F112–F113`, `F115`, `F117`, `F119`, `F121`, `F123`, `F126`, `F128`, `F131`, `F134`) implemented & verified locally under `/api/part-g` and `/dashboard/part-g-practice`, `/dashboard/learning-tools`, `/dashboard/platform-tools`. Remaining items stay in backlog.

| ID | Feature | Effort | Risk | Cost Impact | Dependencies |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **F106** | Project Deep-Dive Questions from My Own Resume | **M** | medium | Free tier OK (uses existing AI quota) | F6 (Resume Analyzer), F10 |
| **F107** | College Viva and Project Defence Practice | **S** | low | Free tier OK (deterministic outlines + export) | F10, F65/F81 (Export) |
| **F108** | Group Discussion (GD) Practice (Solo with AI) | **M** | medium | Free tier OK (consumes 3–4 AI turns/session; watch free quota) | F10, F34 (Voice optional), AI Provider |
| **F109** | Case Study and Guesstimate Practice | **M** | low | Free tier OK (uses existing AI quota for optional feedback) | F10, AI Provider |
| **F110** | "Tell Me About Yourself" Builder | **S** | low | Free tier OK | F34 (Voice WPM/Transcript) |
| **F111** | Communication and English Lab | **M** | low | Free tier OK (browser TTS; optional AI rewrite) | F23 (SM-2), AI Provider |
| **F112** | Timed Mock Test Mode (Multi-Section, Solo) | **L** | medium | Free tier OK (MongoDB autosave) | F10 (Dedupe), F32, F45 |
| **F113** | Interview Round Types (Generic Templates) | **S** | low | Free tier OK | F10 (Dedupe), Config |
| **F114** | Interview Experience Log (Private) | **S** | low | Free tier OK | F14 (Apps), F41 (Custom Sets) |
| **F115** | Confidence and Anxiety Toolkit (Non-Clinical) | **S** | low | Free tier OK (client-side + private journal) | F38 (Notes), A11y |
| **F116** | Daily Personal Question (No Streak Pressure) | **S** | low | Free tier OK | F10 (Dedupe), F69 (Mastery) |
| **F117** | "Teach It Back" Mode (Feynman Method) | **M** | medium | Free tier OK (uses existing AI quota) | F34 (Voice optional), F104 |
| **F118** | Syllabus and Exam-Prep Tracker | **M** | low | Free tier OK | F24 (Study Planner), F23 |
| **F119** | Core CS Revision Sheets | **M** | low | Free tier OK | F104 (Quality), F56 (Links), F65 |
| **F120** | Skill Radar and Progress Visuals (Personal Only) | **S** | low | Free tier OK (Chart.js) | F69 (Mastery), F45 |
| **F121** | Pomodoro & Focus Mode Linked to Study Planner | **S** | low | Free tier OK (offline-capable client timer) | F24 (Study Planner) |
| **F122** | Career Path Explorer with Sourced Information | **M** | low | Free tier OK (curated sourced JSON) | F4, F19 |
| **F123** | Internship & Project Report Builder with Daily Log | **L** | medium | Free tier OK (uses `docx`/Markdown export; optional AI rephrase) | F81 (`docx`), F38 |
| **F124** | Learning Goal Tracker (OKR-Lite) | **M** | low | Free tier OK | F10, F20, F24 |
| **F125** | Job Clipper Browser Extension (MV3) | **M** | medium | Free tier OK (local install); $5 Chrome Web Store fee if published | F14 (Apps), F97 (Scoped Token) |
| **F126** | Paste-an-Email Status Assistant | **S** | medium | Free tier OK (rule parser + optional AI) | F14 (Apps) |
| **F127** | Web Push & Telegram Reminders (Opt-In) | **M** | medium | Free tier OK (VAPID + Telegram Bot); WhatsApp/SMS needs paid provider | F15/F24, Env Secrets |
| **F128** | LinkedIn Data Export Import (User CSV/ZIP) | **M** | medium | Free tier OK (worker/in-memory parse, zip-bomb guard) | Profile, F6, G-4.4 |
| **F129** | GitHub Profile Sync (Public Data Only) | **S** | low | Free tier OK (GitHub API public token + cache) | F26, F80, F-3.4 |
| **F130** | Printable Study Packs & Offline Bundles | **M** | low | Free tier OK | F38, F23, F119, F65 |
| **F131** | In-App Onboarding Tours & Contextual Help | **S** | low | Free tier OK | F31, CHANGELOG |
| **F132** | Speech Commands for Hands-Free Practice | **S** | low | Free tier OK (browser SpeechRecognition) | F34, A11y |
| **F133** | Performance Insights (Question-Level Analytics) | **M** | low | Free tier OK | F10, F112, F45 |
| **F134** | Data Portability V2 and Import | **M** | medium | Free tier OK (dry-run preview + sanitization) | F14, F23, F38, G-4.4 |
| **F135** | Self-Hosting & Developer Experience Pack | **M** | low | Free tier OK (PowerShell setup + OpenAPI + optional Docker Compose Gate 4) | README, `.env.example` |

---

## 10. Backlog H (Part H: F136–F175)

> **Status:** Part H core AI-engineering & learning-science modules (`F136–F139`, `F144`, `F170`, `F173`, `F174`, `F175`) implemented & verified locally under `/api/part-h` and `/dashboard/part-h-engineering`. Remaining items stay in backlog.

| ID | Feature | Effort | Risk | Cost Impact | Worth It (Student Project)? |
| :--- | :--- | :---: | :---: | :--- | :---: |
| **F136** | Streaming AI Responses (SSE) with Cancel | **M** | medium | Free tier OK (SSE buffering caveat on some proxies) | **yes** |
| **F137** | Tool Use / Function Calling for Assistant (Read-Only Allow-List) | **M** | medium | Free tier OK | **yes** |
| **F138** | Model Routing by Task and Cost | **S** | low | Free tier OK (reduces paid/quota burn) | **yes** |
| **F139** | Structured Output Hardening (Schema + Single Repair) | **S** | low | Free tier OK (at most 1 retry) | **yes** |
| **F140** | LLM-as-Judge Calibration with Human Labels | **M** | low | Free tier OK (offline eval script) | **maybe** |
| **F141** | Retrieval Evaluation for Knowledge Base (Recall@k, MRR) | **S** | low | Free tier OK (offline script) | **maybe** |
| **F142** | Prompt Version A/B Testing (Offline First) | **M** | low | Free tier OK | **maybe** |
| **F143** | In-Browser Small Model for Offline Hints (WebLLM) | **L** | high | Free tier OK (heavy client download, WebGPU required) | **no** |
| **F144** | Prompt and Context Budgeting (Token Estimator + Safe Trim) | **S** | low | Free tier OK | **yes** |
| **F145** | Outbox Pattern for Reliable Side Effects | **L** | medium | Free tier OK | **no** |
| **F146** | Event Log (Append-Only Domain Events) for Derived Views | **L** | medium | Free tier OK | **no** |
| **F147** | Read-Model Caching with Explicit Invalidation | **M** | medium | Free tier OK | **maybe** |
| **F148** | MongoDB Schema Versioning & Zero-Downtime Migrations | **M** | low | Free tier OK | **maybe** |
| **F149** | Skill Knowledge Graph (Prerequisites & Shortest Path) | **M** | low | Free tier OK (in-memory adjacency list) | **maybe** |
| **F150** | Question Difficulty Calibration (Analytics Only) | **M** | medium | Free tier OK (needs ≥30 attempts per question) | **no** |
| **F151** | Content-Based Recommendations (User's Own History Only) | **M** | medium | Free tier OK | **maybe** |
| **F152** | Hybrid Search Tuning (Offline NDCG@10 Experiment) | **S** | low | Free tier OK | **no** |
| **F153** | Local-First Notes with Conflict-Free Sync (CRDT / Yjs) | **L** | high | Free tier OK (Gate 4 Yjs) | **no** |
| **F154** | Optional Client-Side Encryption for Private Journal (WebCrypto) | **M** | high | Free tier OK (unrecoverable if passphrase lost) | **no** |
| **F155** | API Layer Options: OpenAPI-First & Typed Client Generation | **M** | medium | Free tier OK | **maybe** |
| **F156** | End-to-End Tests with Playwright | **M** | low | Free tier OK (CI minutes) | **yes** |
| **F157** | Visual Regression Tests | **M** | medium | Free tier OK (flaky across OS fonts) | **no** |
| **F158** | Property-Based Testing for Core Logic (`fast-check`) | **S** | low | Free tier OK (Gate 4 devDependency) | **yes** |
| **F159** | Mutation Testing for Critical Modules | **M** | low | Free tier OK (slow in CI) | **no** |
| **F160** | Contract and API Fuzz Testing | **M** | low | Free tier OK | **maybe** |
| **F161** | Accessibility Automation to WCAG 2.2 AA (`axe-core`) | **S** | low | Free tier OK | **yes** |
| **F162** | Test Data Factories and Deterministic Time/Random | **S** | low | Free tier OK | **maybe** |
| **F163** | Core Web Vitals Real-User Monitoring (Privacy-Friendly) | **S** | low | Free tier OK | **maybe** |
| **F164** | Rendering Strategy Review (`docs/RENDERING.md`) | **S** | low | Free tier OK | **maybe** |
| **F165** | Bundle and Dependency Budget Enforcement | **S** | low | Free tier OK | **maybe** |
| **F166** | Service Worker Precache and Update Flow | **M** | medium | Free tier OK (stale-cache risk if misconfigured) | **no** |
| **F167** | WebAssembly Hot Spots (Only If Measured) | **L** | high | Free tier OK | **no** |
| **F168** | Content Security Policy, Trusted Types and SRI | **M** | medium | Free tier OK | **maybe** |
| **F169** | SBOM, Licence and Provenance Checks | **S** | low | Free tier OK (CI) | **maybe** |
| **F170** | Infrastructure as Code (`render.yaml` & `vercel.json`) | **S** | low | Free tier OK | **yes** |
| **F171** | SLOs and Error Budgets (Realistic Free-Tier) | **S** | low | Free tier OK | **maybe** |
| **F172** | Distributed Tracing Lite (Request ID Timeline) | **S** | low | Free tier OK | **maybe** |
| **F173** | Architecture Decision Records (`docs/adr/`) & API Changelog | **S** | low | Free tier OK | **yes** |
| **F174** | FSRS-Style Scheduler Option & Interleaved Practice | **M** | low | Free tier OK | **yes** |
| **F175** | Confidence Calibration Training (Over/Underconfidence Chart) | **S** | low | Free tier OK | **yes** |

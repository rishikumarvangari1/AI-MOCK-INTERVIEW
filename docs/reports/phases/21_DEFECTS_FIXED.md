# 21 — Defects Discovered & Fixed

1. **Generic Language Curriculum Loop (`server/src/config/languageCatalog.js`):**
   - *Defect:* 16 languages used an identical boilerplate loop with 3 levels and generic `// starter example` text.
   - *Fix:* Replaced with `languageLessonsPart1.js`, `languageLessonsPart2.js`, and `lessonEnricher.js` providing 18 × 7 = 126 real, language-specific 14-section lessons.
2. **Missing 7-Level Domain Curriculum & Assessment Gating (`server/src/config/domainCurriculum.js`, `LessonProgress.js`, `learningLabController.js`):**
   - *Defect:* 50 career domains lacked structured 7-level learning modules; `LessonProgress.level` only allowed 3 levels; opening/clicking complete lacked quiz/rubric verification and separate `attempted`/`completed`/`mastered` tracking.
   - *Fix:* Built 50 × 7 = 350 domain modules, expanded `LessonProgress` schema (`status`, `mastered`, `attempts`, `bestScore`, `lastScore`), and implemented `POST /api/learning-lab/assess` + `POST /api/learning-lab/domains/progress`.
3. **Missing Structured Hands-On Domain Labs (`server/src/config/practicalLabsCatalog.js`, `client/components/StructuredPracticalLabs.tsx`):**
   - *Defect:* `/dashboard/interactive-labs` lacked persistent 14-section domain labs and safe server-side validation.
   - *Fix:* Added 59 14-section practical labs + safe deterministic `POST /api/learning-lab/labs/:labId/validate`.
4. **React ESLint `set-state-in-effect` Error (`client/components/StructuredPracticalLabs.tsx`):**
   - *Defect:* Synchronous `setState` inside `useEffect` triggered `react-hooks/set-state-in-effect`.
   - *Fix:* Scheduled initial async fetches via `window.requestAnimationFrame` with `cancelAnimationFrame` cleanup (`eslint` 0 errors).
5. **TypeScript & Syntax Baseline:** `0` `: any` / `as any` / `@ts-ignore` in `client/`, `JS_SYNTAX_FAILURES=0` across `server/src/**/*.js`.

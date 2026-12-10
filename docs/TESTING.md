# Testing Matrix & Manual Verification Guide — AI-MOCK-INTERVIEW

## 1. Automated Verification Commands (Windows PowerShell)
Run from `AI-MOCK-INTERVIEW-main\`:

1. **50-Domain Coverage Check:**
   `cd server; npm run verify:domains`
   Expected: `Domain verification PASSED: 50 domains × 3 levels (beginner, intermediate, advanced) verified.`
2. **Backend Unit & API Integration Suite:**
   `cd server; npm test`
   Expected: All suites and tests pass (`fail 0`).
3. **Frontend TypeScript Check:**
   `cd client; npx tsc --noEmit`
   Expected: Exits with code 0 and no errors.
4. **Frontend ESLint Check:**
   `cd client; npm run lint`
   Expected: Exits with code 0 and no errors.
5. **Frontend Production Build:**
   `cd client; npm run build -- --webpack`
   Expected: All routes compile and prerender with exit code 0.
6. **Live Smoke Check (when server is running):**
   `cd server; npm run smoke:live`

---

## 2. Feature & Theme Verification Checklist

The local browser smoke sweep covered 56 static routes at desktop and mobile widths in both themes. It checked for visible page content and root-level horizontal overflow while logged out; it does not verify authenticated interactions or every feature workflow.

| Feature | Route | Local Theme Smoke | Automated Tests |
| :--- | :--- | :--- | :--- |
| Home & Navigation | `/` | Scanned (light/dark) | Build prerender |
| Register / Login / Reset | `/register`, `/login`, `/forgot-password`, `/reset-password` | Scanned (light/dark) | `phase1`, `wave_upgrade` |
| Dashboard | `/dashboard` | Scanned (light/dark) | `phase2` |
| Practice & Live Interview (50 domains, preview, 20 Qs) | `/dashboard/interview` | Scanned (light/dark) | `phase4`, `live_interview_upgrade`, `master_v2_features` |
| Resume Analyzer (TF-IDF, 3 charts) | `/dashboard/resume` | Scanned (light/dark) | `phase3`, `master_v2_features` |
| Language & Excel Learning Lab | `/dashboard/learning-lab` | Scanned (light/dark) | `master_v2_features` |
| Company Prep, System Design, Study Planner | `/dashboard/company-prep`, `/dashboard/system-design`, `/dashboard/study-planner` | Scanned (light/dark) | `master_v2_features` |
| Flashcards (SM-2) & Bookmarks | `/dashboard/flashcards`, `/dashboard/bookmarks` | Scanned (light/dark) | `master_v2_features` |
| GitHub Repo Review | `/dashboard/github-review` | Scanned (light/dark) | `master_v2_features` |
| Achievements & My Activity | `/dashboard/achievements`, `/dashboard/activity` | Scanned (light/dark) | `master_v2_features` |
| FAQ, Status, 404/Error | `/faq`, `/status`, `/not-found` | Scanned (light/dark) | Build prerender |

# 21 — Browser Verification (Real Chrome Playwright E2E)

- **Command:** `cd client; node tests/e2e_browser.mjs`
- **Environment:** Next.js 16.4.6 production build (`next start -p 3055`) + Express API (`localhost:5000`) + isolated `MongoMemoryServer` (`8.2.6`) + headless Google Chrome (`playwright-core`).
- **Result:** **`26 / 26` checks PASSED | `0` uncaught `pageerror`s | `9` screenshots captured** (`docs/screenshots/prompt12/`).
- **Verified Checks:**
  1. Landing & Navigation (`/`)
  2. Responsive 7-Width Overflow Check (`320px`, `375px`, `425px`, `768px`, `1024px`, `1366px`, `1920px` — `0` horizontal overflow)
  3. Forgot Password UI (`/forgot-password`)
  4. Registration -> Dashboard (`/register` -> `/dashboard`)
  5. Authenticated Pages: `/dashboard/profile`, `/dashboard/roadmap`, `/dashboard/skills`, `/dashboard/interview`, `/dashboard/history`, `/dashboard/resume`, `/dashboard/career`, `/dashboard/recruiter`, `/dashboard/arena`, `/dashboard/learning-lab`, `/dashboard/interactive-labs`, `/dashboard/data-sql-labs`, `/dashboard/regex-lab`, `/dashboard/settings`
  6. 404 Error Boundary (`/this-route-does-not-exist-404`)
  7. Learning Lab 50-Domain Tab + `320px` Mobile Overflow Check
  8. Interactive Labs 59-Lab Structured Workspace + Live Submission Validation
  9. AI Assistant Widget Open + Question Submission
  10. Logout + Protected Route Guard
  11. Unauthorized Admin Blocked for Student + Authorized Admin Console + Interview Monitoring
  12. Two-Account Peer Challenge Browser Session

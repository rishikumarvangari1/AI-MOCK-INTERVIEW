# 13 — Project Architecture (`AI-MOCK-INTERVIEW`)

## Verified Technology Stack
- **Frontend (`client/`):** Next.js `16.4.6` (App Router, Webpack build), React `19.3.0`, TypeScript, Tailwind CSS `v4`, Chart.js `4.6.1`, Lucide Icons `1.72.0`, Radix UI `1.8.1`.
  - **Pages:** `59` `page.tsx` files (`61` compiled Next.js routes including `/_not-found` and `/p/[slug]`).
  - **Components:** `8` shared files (`Navbar.tsx`, `Navbar.css`, `AIAssistantWidget.tsx`, `CommandPalette.tsx`, `DomainPicker.tsx`, `InterviewWorkspace.tsx`, `AccentPalettePicker.tsx`, `ProtectedRoute.tsx`).
- **Backend (`server/`):** Node.js + Express (`server/src/index.js` -> `server/src/app.js`).
  - **Modules:** `21` route files, `21` controllers, `33` Mongoose models, `10+` service modules.
- **Database:** MongoDB (`mongoose`), local testing via `MongoMemoryServer` (`8.2.6`), production configured via `MONGO_URI` (MongoDB Atlas).
- **Authentication:** `jsonwebtoken` (`HS256` pinned) + `bcryptjs` + `HttpOnly` `auth_token` cookie + CSRF origin/header guards.
- **AI Providers:** Google Gemini (`gemini.service.js`), Groq (`groq.service.js`, `groq-sdk`), OpenRouter (`openrouter.service.js`) in a retry/fallback cascade (`ai-provider.service.js`).
- **Email:** `nodemailer` SMTP (`emailService.js`).
- **Testing & Browser Automation:** `node --test --test-concurrency=1` (`28` test files, `23` suites / `147` tests), `playwright-core` + local Google Chrome (`client/tests/e2e_browser.mjs`), custom load script (`smokeLoad.js`), offline eval (`evals/runEval.js`).
- **Hosting Config:** Render (`render.yaml` for `server/`) + Vercel (`client/`).

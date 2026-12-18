# 01 — Forensic Project Inventory (`AI-MOCK-INTERVIEW`)

- **Audit Mode:** Read-only forensic inspection (no source edits, no commits, no DB mutations).
- **Repository:** `rishikumarvangari1/AI-MOCK-INTERVIEW` (`main` branch)

## 1. Quantitative Inventory
- **Frontend source files (`client/app`, `client/components`, `client/context`, `client/lib`):** `91` files (`57` `page.tsx` routes; `59` total Next.js build routes)
- **Backend source files (`server/src/`):** `101` files (`19` route files, `31` Mongoose model files, controllers, services, middleware, config, utils)
- **Total inspected source files (`client/` + `server/src/`):** `192`
- **Backend test/helper files (`server/tests/`):** `25` files (`22` `*.test.js` suites + `httpTestClient.js` + `smokeLoad.js` + fixtures; `128` passing test cases in `npm test`)

## 2. Framework & Dependency Forensics
- **Frontend (`client/package.json`):** Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript `^5`, Tailwind CSS `^4.3.3`, `chart.js` `^4.6.1`, `react-chartjs-2` `^5.3.1`, `lucide-react` `^1.72.0`, `sql.js` `^1.17.0`, `eslint` `^9` (`eslint-config-next` `16.4.6`).
- **Backend (`server/package.json`):** Node.js `>=20.19.0`, Express `^5.3.0`, Mongoose `^9.13.4`, `jsonwebtoken` `^9.0.3`, `bcryptjs` `^3.0.3`, `cors` `^2.8.6`, `dotenv` `^17.4.2`, `multer` `^2.5.0`, `nodemailer` `^10.6.6`, `groq-sdk` `^0.37.0`, `pdf-parse` `^1.1.1`, `pdfjs-dist` `^5.0.0`, `mammoth` `^1.13.0`, `docx` `^9.16.2`.
- **Testing & Load:** Node built-in `node --test`, `mongodb-memory-server` `^12.0.0`, `autocannon` `^9.0.0`.
- **Vulnerability Audit (`npm audit --omit=dev --audit-level=high`):** `0` high/critical vulnerabilities in both `server/` and `client/`.

## 3. Core Architecture Map
- **Entry & App:** `server/src/index.js` → `server/src/config/env.js`, `server/src/config/db.js`, `server/src/app.js`
- **Frontend API Client & Auth:** `client/lib/api.ts` (`credentials: "include"`, `X-Requested-With: XMLHttpRequest`, `timeoutMs: 60000`), `client/context/Authcontent.tsx`, `client/components/ProtectedRoute.tsx`
- **AI Layer:** `server/src/services/ai/ai-provider.service.js`, `gemini.service.js`, `groq.service.js`, `openrouter.service.js`, `server/src/services/interviewEvaluationEngine.js`
- **Email Layer:** `server/src/services/emailService.js` (Nodemailer SMTP + optional Google Apps Script relay)

# Final Testing Report — AI-MOCK-INTERVIEW

| Suite / Command | Result | Details |
| :--- | :---: | :--- |
| `cd server; npm test` | **PASS** | **128 / 128** tests across **18** suites (`0` failed, `0` skipped) |
| `node --test tests/e2e_journeys.test.js` | **PASS** | **8 / 8** full user journeys (`JOURNEY 1–8`) on `MongoMemoryServer` |
| `node --test tests/email_service.test.js` | **PASS** | **6 / 6** SMTP transport, port fallback, rejection & HTML template checks |
| `cd server; npm run verify:domains` | **PASS** | **50 domains × 3 levels** (`beginner`, `intermediate`, `advanced`) |
| `cd server; npm run eval` | **PASS** | **30 / 30** golden & red-team AI evals |
| `cd server; npm run test:load` | **PASS** | **5,780 requests** \| `p95 = 11ms` \| `non2xx = 0` \| `errors = 0` |
| `cd client; npx tsc --noEmit` | **PASS** | **0** TypeScript errors |
| `cd client; npm run lint` | **PASS** | **0** ESLint errors/warnings |
| `cd client; npm run build -- --webpack` | **PASS** | **59 / 59** routes compiled cleanly |
| `npm audit --omit=dev --audit-level=high` | **PASS** | `0` vulnerabilities (`server` & `client`) |

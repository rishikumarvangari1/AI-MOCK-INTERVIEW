# 13 — Full Regression & Performance Results (Prompt 18)

| Suite / Check | Command | Result | Exact Observed Counts |
|---|---|---|---|
| **Backend Automated Tests** | `cd server; npm test` | **PASS** | **172 / 172 PASS** across **31 suites** (`0` fail, `0` cancel, `0` skip, `duration_ms 192973+`) |
| **Domain Catalog Verification** | `cd server; npm run verify:domains` | **PASS** | `50 domains × 3 levels (beginner, intermediate, advanced) verified.` |
| **Golden & Red-Team Offline Eval** | `cd server; npm run eval` | **PASS** | `30 / 30 PASSED` (Mock/Offline) |
| **Local API Load Test** | `cd server; npm run test:load` (`/api/domains`) | **PASS** | `env=local-loopback \| duration=3.04s \| total=3720 \| successful=3720 \| failed=0 \| errorRate=0.00% \| p50=7ms \| p95=16ms \| p99=24ms` |
| **Frontend TypeScript, ESLint & Build** | `cd client; npx tsc --noEmit; npm run lint; npm run build -- --webpack` | **PASS** | Exit code **0**, **`61 / 61`** Next.js routes compiled cleanly |
| **Playwright Real Chrome E2E** | `cd client; node tests/e2e_browser.mjs` | **PASS** | **`26 / 26` PASS**, **`0` uncaught page errors**, **`9` screenshots** (`320`–`1920px`, auth, logout, 50-domain curriculum, 59-lab validation, AI assistant, admin RBAC, 404) |

## External Integration Boundary Note
- Local integration tests use `MongoMemoryServer` and offline provider/SMTP failure simulations (`validateConfig` confirmed `mongoUriSet: true`, `smtpConfigured: true`, `providers: { gemini: true, groq: true, openrouter: true, primary: "gemini" }`).
- Live external network calls to MongoDB Atlas, Gemini, Groq, OpenRouter, and SMTP inboxes were **not** executed inside the offline sandbox, and local loopback load metrics do not represent live production hosting throughput.

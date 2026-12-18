# 13 — Testing Baseline (Prompt 1/20)

| Test Layer | Command | Latest Observed Result |
|---|---|---|
| **Backend Unit & Integration** | `cd server; npm test` (`node --test --test-concurrency=1 tests/*.test.js`) | **`147 / 147` PASS** across `23` suites (`0` fail/cancel/skip, `150.4s`) |
| **Domain Catalog Verification** | `cd server; npm run verify:domains` | **`50 domains × 3 levels` PASSED** |
| **Offline AI Eval** | `cd server; npm run eval` | **`30 / 30` PASSED** |
| **Local API Load Test** | `cd server; npm run test:load` | **`3410 reqs | p95=31ms | non2xx=0 | errors=0`** (earlier isolated: `9990 reqs | p95=6ms`) |
| **Frontend Typecheck, Lint & Build** | `cd client; npx tsc --noEmit; npm run lint; npm run build -- --webpack` | Exit **`0`**, **`61 / 61`** Next.js routes built cleanly |
| **Playwright Real Chrome E2E** | `cd client; npm run test:e2e` | **`18 / 18` PASS**, **`0` page errors**, **`9` screenshots** (`320`–`1920px`, `/dashboard`, `/admin`) |
| **Real AI Providers** | Prompt 12 live probes (`testProvider`, `askAIJson`, `evaluateInterviewAnswer`) | **Gemini / Groq / OpenRouter `PONG` 3/3**, `REAL_AI_Q`, `REAL_AI_EVAL=94` |
| **Dependency Security (`npm audit`)** | `npm audit --omit=dev` (root, `server`, `client`) | **`0` vulnerabilities** |

# 10 — Full Regression Results (Reproduced Post-All-Edits)

All commands below were independently executed after the final Prompt 9 edit:

| Check | Command | Result | Details |
|---|---|---|---|
| **Backend Automated Test Suite** | `cd server; npm test` (`node --test --test-concurrency=1 tests/*.test.js`) | **PASS** | **146 / 146 PASS** across **23 suites**, `0` failed, `0` cancelled, `0` skipped, `110,537.34 ms` |
| **Domain Catalog Verification** | `cd server; npm run verify:domains` | **PASS** | `Domain verification PASSED: 50 domains × 3 levels (beginner, intermediate, advanced) verified.` |
| **Golden & Red-Team Offline Eval** | `cd server; npm run eval` | **PASS** | `Golden & Red-Team Eval (Mock/Offline): 30/30 PASSED` |
| **API Load Test** | `cd server; npm run test:load` (`/api/domains`) | **PASS** | `9190 reqs | p95=7ms | non2xx=0 | errors=0` |
| **Frontend TypeScript, ESLint & Build** | `cd client; npx tsc --noEmit; npm run lint; npm run build -- --webpack` | **PASS** | Exit code **0**, **`61 / 61`** Next.js routes compiled cleanly (`57s`) |

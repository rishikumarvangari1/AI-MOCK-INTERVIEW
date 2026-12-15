# 11 — Regression Test Results

- **Server Automated Test Suite (`node --test --test-concurrency=1 tests/*.test.js`):**
  - **Total tests:** **147** across **23 suites**
  - **Passed:** **147**
  - **Failed:** **0**
  - **Cancelled:** **0**
  - **Skipped:** **0**
  - **Duration:** `106,160.66 ms`
- **Additional Server Scripts:**
  - `npm run verify:domains`: **PASSED** (`50 domains × 3 levels verified`)
  - `npm run eval`: **`30 / 30` PASSED** (`Golden & Red-Team Eval (Mock/Offline)`)
  - `npm run test:load`: **`9190 reqs | p95=7ms | non2xx=0 | errors=0`**
- **Client Verification (`npx tsc --noEmit; npm run lint; npm run build -- --webpack`):**
  - Exit code **0**, **`61 / 61`** routes built cleanly, `0` TypeScript errors, `0` ESLint errors.
- **Test Coverage Tooling:** `node --test` ran without `--experimental-test-coverage` percentage collection; all `23` backend suites passed.

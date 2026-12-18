# 10 — Performance Acceptance Report

## Measured Results (Local Windows Environment)
- **API Throughput & Latency (`cd server; npm run test:load` on `/api/domains`):**
  - Requests completed: **`9,190`**
  - 95th percentile latency (`p95`): **`7 ms`**
  - Non-2xx responses: **`0`**
  - Transport errors: **`0`**
- **Backend Test Suite Execution (`146` tests across `23` suites sequentially):** **`110.5s`** (`--test-concurrency=1` prevents concurrent `MongoMemoryServer` `mongod` contention).
- **Frontend Production Build (`Next.js 16.4.6` Webpack):**
  - Webpack compile: **`5.1s`**
  - TypeScript typecheck: **`4.0s`**
  - Static page generation (`61 / 61` routes): **`1.96s`** (total script duration including `eslint`: **`57s`**).
- **AI Provider Latency:** Not measurable against live external Gemini/Groq/OpenRouter endpoints in this offline verification run (`BLOCKED`).

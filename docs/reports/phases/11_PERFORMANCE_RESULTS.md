# 11 — Performance Results

- **API Load Test (`cd server; npm run test:load` against `/api/domains`):** **`9,190` requests**, **`p95 = 7 ms`**, **`non2xx = 0`**, **`errors = 0`**.
- **Full Backend Sequential Suite (`147` tests):** **`106.16 s`** (`--test-concurrency=1`).
- **Frontend Production Build (`Next.js 16.4.6` Webpack):** **`5.1 s`** compile + **`4.0 s`** TypeScript + **`1.96 s`** static generation for **`61 / 61`** routes (`57 s` total with ESLint).
- **Live External AI Latency:** Not measured offline (`BLOCKED` without live external provider calls).

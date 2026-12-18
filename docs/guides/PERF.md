# Performance & Load Testing (`F74`)

## Local Load Test Command
Run against an isolated local Express instance (rate limiters raised for benchmark):
```powershell
cd AI-MOCK-INTERVIEW-main\server
npm run test:load
```

## Targets & Free-Tier Limits
- **API `/api/domains` & `/api/health`:** `< 100ms` p95 locally, `0` errors under 10 concurrent connections.
- **Render Free Tier:** Cold starts take ~30–50s after 15 minutes of inactivity (`client/lib/api.ts` uses `60_000` ms timeout).
- **Heavy Browser Labs (`F85`, `F86`, `F87`):** `sql.js` WASM (`public/sql-wasm.wasm`) and `Pyodide` (`v0.26.4`) are lazy-loaded only when the user opens those tabs, keeping initial page bundles fast.

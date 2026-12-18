# Known Limitations & External Blockers

1. **External Hosting Dashboards (Vercel & Render):** Live production deployments (`ai-mock-interview-lilac-omega.vercel.app`, `ai-mock-interview-wox9.onrender.com`) require setting environment variables and triggering deploys in their respective dashboards (commits remain local until explicitly pushed).
2. **External AI & Atlas Live Calls:** Offline/mocked provider tests and `MongoMemoryServer` E2E tests pass `100%`; live calls to external Gemini/Groq/OpenRouter keys, Atlas `MONGO_URI` (confirm database name vs default `test`), and real Gmail inbox delivery require valid live credentials.
3. **Optional Heavy Browser Runtimes:** Client-side Pyodide / external code runners remain optional progressive enhancements.

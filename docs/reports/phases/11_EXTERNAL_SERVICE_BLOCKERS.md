# 11 — External Service Blockers

1. **Live External AI Providers (`REQ-21` — `BLOCKED`):** Real API verification for Gemini, Groq, and OpenRouter requires live API keys and outbound network access outside this offline run.
2. **Live External SMTP Inbox Delivery (`REQ-06` — `PARTIAL`):** Real mailbox delivery requires live SMTP credentials (`SMTP_HOST`/`SMTP_USER`/`SMTP_PASSWORD`).
3. **Networked Dependency Scan (`REQ-22` — `BLOCKED` in sandbox):** `npm audit --omit=dev` returned `ENOTFOUND registry.npmjs.org` in the offline sandbox.
4. **Playwright Headless Browser (`REQ-24` — `PARTIAL`):** Playwright is not installed in `client/package.json`.
5. **Production Deployment (`REQ-25` — `BLOCKED` / Excluded):** Live Render, Vercel, and MongoDB Atlas endpoints were not modified or probed per explicit rules.

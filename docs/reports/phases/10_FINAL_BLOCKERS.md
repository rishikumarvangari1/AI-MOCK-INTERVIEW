# 10 — Final Blockers & Unverified Boundaries

1. **Live External AI Providers (`REQ-21` — `BLOCKED`):** Real HTTPS calls to Google Gemini, Groq, and OpenRouter require live API keys and outbound network access outside this offline verification environment.
2. **Live External SMTP Inbox Delivery (`REQ-06` — `PARTIAL`):** Token/OTP hashing, expiry, and 5-attempt lockout are verified locally; actual email receipt in a real mailbox requires live SMTP credentials.
3. **Offline Dependency Scan (`REQ-22` — `BLOCKED` in sandbox):** `npm audit --omit=dev` failed in the sandbox due to blocked DNS (`ENOTFOUND registry.npmjs.org`); re-run in a networked shell before final release sign-off.
4. **Real Browser Playwright Suite (`REQ-24` — `PARTIAL`):** Playwright is not installed in `client/package.json`; visual pixel verification across `320px`–`1920px` and interactive browser E2E require installing Playwright or manual browser testing.
5. **Production Deployment (`REQ-25` — `BLOCKED` / Excluded):** Uncommitted local work has not been committed, pushed to GitHub, or deployed to Render/Vercel; live production verification must follow deployment.

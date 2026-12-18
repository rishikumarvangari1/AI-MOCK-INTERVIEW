# 04 — Unresolved Test Failures & External Blockers

- **Automated Test Failures:** **0** (`135 / 135` server tests pass; `61 / 61` Next.js build routes pass; `0` TS/ESLint errors).
- **External / Tooling Blockers (Honest Reporting):**
  1. **Live Gmail Inbox Delivery (Journey 2):** Automated SMTP transport tests pass (`6/6`), but actual inbox receipt requires live Gmail SMTP execution.
  2. **Live Render / Atlas / External AI Keys:** Live Render health probe timed out (`15s`); live external Gemini/Groq/OpenRouter inference and production Atlas writes were intentionally excluded to protect production data.
  3. **Playwright Browser Runner (Journey 11):** Playwright is not installed in `client/`; route HTTP `200` (`14/14`) and production build (`61/61`) passed, while pixel-level viewport rendering (`360px`–`1440px`) awaits browser automation if desired.

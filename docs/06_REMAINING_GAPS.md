# 06 — Remaining Gaps & External Blockers

The following items remain outside local offline verification or intentionally out of scope for this offline audit:

1. **Password Recovery Live Email Delivery (`PARTIAL`)**
   - Token/OTP generation, SHA-256 hashing, expiry, 5-attempt lockout, and password update are verified locally (`wave_upgrade.test.js`, `prompt3_security_adversarial.test.js`), but real SMTP delivery to an external inbox requires live SMTP credentials (`BLOCKED` externally).
2. **Live External AI Provider Calls (`BLOCKED` externally)**
   - Gemini, Groq, and OpenRouter code paths and `fallback_bank` recovery are verified offline (`evals/runEval.js` `30/30`, `e2e_journeys.test.js` Journey 8), while live external LLM calls require active API keys outside this offline test run.
3. **Stateless Bearer JWT Revocation on Logout (Architectural Note)**
   - `POST /api/auth/logout` clears the `HttpOnly` `auth_token` cookie, while a previously extracted Bearer JWT remains valid until its `7d` expiration (no server-side token denylist/refresh-token store).
4. **Live Production & Headless Browser Click-Through (`NOT RUN`)**
   - Per rules, no git commits, pushes, Render/Vercel deployments, or production DB writes were executed, and Playwright is not installed in `client/package.json`.

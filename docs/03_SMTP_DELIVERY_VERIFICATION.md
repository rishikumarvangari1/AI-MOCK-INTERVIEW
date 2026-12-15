# 03 — SMTP Delivery Verification (`AI-MOCK-INTERVIEW`)

- **Affected Files:** `server/src/services/emailService.js`, `server/src/config/env.js`, `server/tests/email_service.test.js`.
- **Verified Transport & Error Behavior (`6 / 6 PASS` in `email_service.test.js`):**
  - Enforces `TLSv1.2+`, `connectionTimeout: 10_000`, `greetingTimeout: 10_000`, `socketTimeout: 20_000`.
  - Falls back from SMTP port `587` to `465`.
  - Validates `FRONTEND_URL` in production (rejects `http://` or `localhost` reset URLs).
  - Escapes HTML entities in email templates and propagates SMTP rejection errors without returning false `200` success.
- **External Blocker:** Live Gmail inbox delivery is **BLOCKED (External)** in this workspace (no live email dispatched without explicit user trigger/credentials).

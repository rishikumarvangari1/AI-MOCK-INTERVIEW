# SMTP Configuration & Testing — AI-MOCK-INTERVIEW

- **Implementation (`server/src/services/emailService.js`, `server/src/controllers/authController.js`):**
  - Supports Nodemailer SMTP (`SMTP_HOST`, `SMTP_PORT` with `587` ↔ `465` fallback, `TLSv1.2+`, `connectionTimeout: 10s`, `socketTimeout: 20s`) and optional HTTP relay (`EMAIL_API_URL`, `EMAIL_API_SECRET`).
  - Validates `FRONTEND_URL` in production (rejects `http://` or `localhost` reset links).
  - Generates 15-minute SHA-256-hashed reset tokens and 6-digit OTPs with 5-attempt lockout, sending HTML-escaped templates with password-reset confirmation emails.
- **Automated Verification (`tests/email_service.test.js`):** **6 / 6 PASS** (recipient targeting, prod URL enforcement, localhost rejection in prod, port `587 -> 465` fallback, SMTP error propagation without fake 200s, HTML escaping).
- **Live Inbox Delivery Status:** **BLOCKED (External)** — live Gmail inbox delivery is not triggered automatically without user action/live SMTP authorization.

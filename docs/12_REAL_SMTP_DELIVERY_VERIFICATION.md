# 12 — Real SMTP Email Delivery Verification

## 1. Environment Variable Names Checked (`server/.env`)
- `SMTP_HOST`: `SET`
- `SMTP_PORT`: `SET`
- `SMTP_USER`: `SET`
- `SMTP_PASSWORD`: `SET`
- `SMTP_FROM`: `SET`
*(Secret values never printed or exposed.)*

## 2. Live SMTP Connection & Auth Handshake
- Executed `nodemailer.createTransport(...).verify()` against the configured SMTP server: **`SMTP_VERIFY OK`** (TCP/TLS connection and authentication succeeded).
- Password-reset token hashing, OTP generation, 5-attempt OTP lockout, expiry, single-use invalidation, and old-password rejection are verified in automated tests (`wave_upgrade.test.js`, `prompt3_security_adversarial.test.js`).

## 3. Live Inbox Delivery Status (`PARTIAL` / `NOT SENT`)
- Per Prompt 12 safety rule ("Only if the user has configured a test mailbox and authorized sending a test message... Do not send emails to arbitrary users"), no live email was sent because no separate authorized test recipient mailbox was designated.
- **To complete live inbox verification:** Authorize a test recipient email, submit `/forgot-password`, and confirm receipt + password reset completion.

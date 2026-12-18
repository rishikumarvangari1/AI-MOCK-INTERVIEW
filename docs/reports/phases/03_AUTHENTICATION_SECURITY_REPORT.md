# 03 — Authentication Security Report (`AI-MOCK-INTERVIEW`)

- **Evidence:** `server/src/controllers/authController.js`, `server/src/middleware/authMiddleware.js`, `server/src/app.js`, `server/tests/prompt3_security_adversarial.test.js`, `server/tests/auth_session_rate_limit.test.js`, `server/tests/csrf_protection.test.js`.
- **Verified Protections:**
  1. **Registration:** Rejects short/missing/mismatched/oversized fields (`400`), ignores `role: "admin"` (`student` enforced), hashes passwords with `bcryptjs`, and enforces atomic uniqueness under concurrent duplicate registration (`201` + `409`).
  2. **Login & Cookies:** Blocks NoSQL operator objects (`$ne`/`$gt` → `400`), rejects wrong credentials (`401`), sets `HttpOnly` `auth_token` cookie (`Secure` in prod, `SameSite` `none`/`lax`, `Path=/`), clears cookie on `POST /api/auth/logout`, and enforces `authLimiter` (`30`/15 min).
  3. **Password Recovery:** Stores SHA-256 hashed reset token & 6-digit OTP (`15 min` TTL, `5`-attempt lockout), rejects malformed/reused tokens (`400`), invalidates old password (`401`), and accepts new password (`200`).
  4. **JWT Validation:** Rejects expired and wrong-secret forged JWTs (`401`).
- **Retest Status:** **PASS** (local automated adversarial checks) — see `03_REMAINING_SECURITY_RISKS.md` for optional stateless-JWT revocation & MFA notes.

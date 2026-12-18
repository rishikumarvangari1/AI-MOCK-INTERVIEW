# 09 — Security Repair Report

## Prompt 9 Hardening Applied
1. **JWT Algorithm Pinning (`server/src/middleware/authMiddleware.js`):**
   - Updated `jwt.verify(token, secret)` to `jwt.verify(token, secret, { algorithms: ["HS256"] })` to reject `alg: "none"` and unexpected signing algorithms (`HS512`, `RS256`).
2. **Automated Security & Reliability Regression Tests (`server/tests/prompt9_security_reliability.test.js`):**
   - Verified rejection of `alg: "none"` and `HS512` JWTs (`401`), presence of `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Cross-Origin-Opener-Policy: same-origin`, `400 INVALID_JSON` on malformed payloads, and `429 RATE_LIMITED` + `Retry-After` on auth rate limiting.
3. **Full Backend Regression Verification (`cd server; npm test`):**
   - **146 / 146 PASS** across **23 suites** (`0` failed, `0` cancelled, `0` skipped, `110,704.01 ms`).

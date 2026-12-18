# 09 — Security Audit (`AI-MOCK-INTERVIEW`)

## Security Controls Inspected & Verified
- **Authentication & Password Storage:** `bcrypt` hashing (`User.js`), `HttpOnly` `auth_token` cookie (`SameSite: none` + `Secure` in production, `lax` locally), JWT expiration (`7d`), `algorithms: ["HS256"]` pinned in `authMiddleware.js` (added in Prompt 9), SHA-256 hashed reset tokens & 6-digit OTPs with 5-attempt lockout, and authenticated `POST /api/auth/change-password`.
- **Injection & Request Hardening:** Strict `typeof` checks against NoSQL operator payloads (`{ $ne: "" }`), `express.json` malformed-JSON (`400 INVALID_JSON`) and size-limit (`413 PAYLOAD_TOO_LARGE`) handlers, `validateObjectId` (`400 INVALID_ID`), and `sanitizePromptInput` for LLM prompts.
- **CSRF & CORS:** Cookie-authenticated mutations require verified `Origin` in `corsOrigins` and `X-Requested-With` header (`csrf_cookie_auth.test.js`); Bearer-token API requests remain supported.
- **Security Headers (`securityMiddleware.js`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: cross-origin`, `X-XSS-Protection: 0`, and production `Strict-Transport-Security`.
- **Rate Limiting:** Auth and general rate limiters emit `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`, `Retry-After`, and `429 RATE_LIMITED`.
- **File Upload Security (`resumeRoutes.js`):** `multer.memoryStorage()`, 5 MB cap, path-traversal filename checks, extension + magic-byte signature validation (`phase3.test.js`).
- **Automated Verification (`cd server; npm test`):** **146 / 146 PASS** across **23 suites** (`0` failed).

# 11 — Security Acceptance Report

- **Verified Controls (`PASS`):** `bcrypt` password hashing, `HS256` JWT algorithm pinning (`alg:none` & `HS512` rejected), `HttpOnly` auth cookies, CSRF `Origin` + `X-Requested-With` enforcement, NoSQL injection rejection, `requireRole("admin")` RBAC, cross-user IDOR blocking, rate limiting (`429 RATE_LIMITED`), magic-byte upload validation, and security headers.
- **Dependency Audit (`REQ-22` — `BLOCKED` in sandbox):** Fresh `npm audit --omit=dev` failed in offline sandbox (`ENOTFOUND registry.npmjs.org`); earlier pre-checkpoint networked run reported `0` high/critical prod vulnerabilities.
- **Open Architectural Note:** Stateless Bearer JWTs remain valid until `7d` expiration after cookie logout; no signup email verification or 2FA MFA.

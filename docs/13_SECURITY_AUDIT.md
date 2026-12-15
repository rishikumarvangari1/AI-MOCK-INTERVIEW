# 13 — Security Audit (Prompt 1/20 Baseline)

- **Verified Controls (`PASS`):**
  - `bcrypt` password hashing (`User.js`), `HttpOnly` cookie (`auth_token`), `HS256`-pinned JWT (`authMiddleware.js`, `assistantController.js`), SHA-256 reset tokens/OTPs with 5-attempt lockout, authenticated `POST /api/auth/change-password`.
  - CSRF `Origin` + `X-Requested-With` guard on cookie mutations, NoSQL operator rejection, `requireRole("admin")` RBAC across `/api/admin/*`, cross-user IDOR isolation, `429 RATE_LIMITED`, security headers (`nosniff`, `DENY`, `COOP`, `CORP`, prod HSTS), magic-byte upload validation.
  - Networked `npm audit --omit=dev`: **`0` vulnerabilities** across root, `server/`, and `client/`.
- **Low/Medium Notes for Prompts 6 & 17:**
  - Stateless Bearer JWTs remain valid until `7d` expiry after cookie logout (no server-side denylist).
  - `2` stray `.bak` files in `server/src/services/` should be removed cleanly in Prompt 16.

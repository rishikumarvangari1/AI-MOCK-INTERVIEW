# 11 — Remaining Defects & Architectural Notes

- **Critical / High Reproducible Local Defects:** **0** (`147/147` server tests and `61/61` client build routes pass).
- **Architectural / Lower-Severity Notes:**
  1. Stateless Bearer JWTs remain valid until `7d` expiration after cookie logout (no server-side token denylist/refresh-token store).
  2. No signup email verification or login 2FA/MFA.
  3. Uncommitted working-tree changes from Prompts 2–11 await clean commits before any push/deploy.

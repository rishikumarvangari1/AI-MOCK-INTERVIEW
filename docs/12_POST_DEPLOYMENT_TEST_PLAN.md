# 12 — Post-Deployment Test Plan

1. **Backend Health (`GET /api/health`):** Confirm `200`, `database: "Connected"`, `smtpConfigured: true`, and `aiProviders` availability.
2. **Auth & Password Reset Smoke Test:** Register an isolated test account on the live frontend, sign in, test `/forgot-password` to an authorized test mailbox, verify email receipt, and reset password.
3. **Core Interview & Resume Flow:** Upload a test `.txt` resume, start a 5-question interview, submit 1 answer, verify live AI evaluation, and complete/view results.
4. **Admin RBAC & Monitoring:** Confirm student account is blocked from `/admin` (`403`) and admin account can view `/admin` Interview Monitoring.
5. **Cleanup:** Delete the disposable test account via `/dashboard/profile` (`DELETE /api/profile`).

# 06 — Missing Features & Defects Identified Report

During the Prompt 6 source-level audit across Categories A–F, two genuine functional gaps were identified between the documented feature scope and the actual implemented routes/UI:

1. **Category A — Authenticated Password Change (`POST /api/auth/change-password` + Settings Form)**
   - **Finding:** `server/src/routes/auth.js` and `server/src/controllers/authController.js` only implemented unauthenticated email-based password reset (`/forgot-password`, `/reset-password`). Signed-in users visiting `/dashboard/settings` had only a link to `/forgot-password` and no way to update their password using their current password.
   - **Resolution:** Implemented `changePassword` in `server/src/controllers/authController.js`, mounted `POST /api/auth/change-password` behind `authMiddleware` in `server/src/routes/auth.js`, and added the **Change Password** form in `client/app/dashboard/settings/page.tsx`.

2. **Category F — Admin Interview Monitoring (`GET /api/admin/interviews` + Admin Console Table)**
   - **Finding:** `server/src/routes/adminRoutes.js` and `server/src/controllers/adminController.js` exposed aggregate counts (`/overview`), user role management (`/users`), audit logs (`/audit-logs`), and fallback question bank CRUD (`/question-bank`), but had no endpoint or `/admin` UI view to inspect individual interview sessions, completion progress, scores, or integrity warnings.
   - **Resolution:** Implemented `listInterviews` in `server/src/controllers/adminController.js`, mounted `GET /api/admin/interviews` behind `authMiddleware` + `requireRole("admin")` in `server/src/routes/adminRoutes.js`, and wired the **Interview Monitoring** table in `client/app/admin/page.tsx`.

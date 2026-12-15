# 06 — Feature Repair Report

## Summary of Changes Implemented

| Area | File Modified / Created | Change Summary |
|---|---|---|
| **Auth Backend** | `server/src/controllers/authController.js` | Added `changePassword` handler: validates `currentPassword`, `newPassword` (6–128 chars), optional `confirmNewPassword`, rejects unchanged password (`400`), verifies `user.comparePassword(currentPassword)` (`401`), saves new hashed password, clears pending reset tokens/OTPs, refreshes `HttpOnly` auth cookie, and logs `auth_password_changed` activity. |
| **Auth Routes** | `server/src/routes/auth.js` | Mounted `POST /api/auth/change-password` with `authMiddleware`. |
| **Settings UI** | `client/app/dashboard/settings/page.tsx` | Added **Change Password** form wired to `POST /api/auth/change-password` with client validation, loading state, and error/success alerts. |
| **Admin Backend** | `server/src/controllers/adminController.js` | Added `listInterviews` handler: supports pagination (`page`, `limit`) and filters (`status=completed|in_progress`, `domain`), joins sanitized candidate `name`/`email`, returns `domainName`, `difficulty`, `interviewType`, `isComplete`, `overallScore`, `integrityRisk`, `tabSwitchCount`, `questionCount`, and `answeredCount` without leaking raw answers. |
| **Admin Routes** | `server/src/routes/adminRoutes.js` | Mounted `GET /api/admin/interviews` under `authMiddleware, requireRole("admin")`. |
| **Admin Console UI** | `client/app/admin/page.tsx` | Fetched `/api/admin/interviews?limit=20` and rendered the **Interview Monitoring** table. |
| **Automated Tests** | `server/tests/prompt6_feature_gaps.test.js` | Added integration tests covering `POST /api/auth/change-password` and `GET /api/admin/interviews` RBAC/filtering/projection. |

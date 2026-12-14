# Changelog

## 2026-12-06 — Master V2 Feature & Security Release
- **Security & Auth:** Migrated frontend JWT storage to `HttpOnly` cookies with `POST /api/auth/logout`, CSRF origin validation, strong `JWT_SECRET` enforcement, constant-time reset token verification, and password-reset confirmation emails via Nodemailer.
- **Registration & Deployment Stabilization:** Increased API cold-start timeout to 60s, improved network diagnostics, and merged `CORS_ORIGIN`, `CLIENT_URL`, and `FRONTEND_URL` in backend config.
- **50 Domains:** Expanded interview domain catalog from 22 to 50 domains (`server/scripts/verifyDomains.js`).
- **Practice Interview & Resume:** Added `POST /api/interviews/preview` (up to 20 questions, rubric preview, per-user deduplication) and TF-IDF + cosine similarity target-role scoring with Bar, Histogram, and Pie charts.
- **Learning Lab & Workspace:** Added 18-language Programming Learning Lab (`/dashboard/learning-lab`) with browser-sandboxed JS execution, Explain-Only safe mode, AI Tutor, and Excel formula lab; plus Company Prep, System Design Practice, AI Study Planner, Bookmarks, Idempotent Achievements, My Activity Audit Trail, FAQ, and Status pages.

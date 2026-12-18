# 12 — Deployment Checklist

1. **Git Review & Commit (User-Authorized):** Review `git status` / `git diff` (ensure no `.env` or debug artifacts), commit local Prompt 2–12 changes cleanly on `main`, and push to `origin/main`.
2. **Backend (Render — `server/`):**
   - Build: `npm ci` | Start: `npm start` | Health Check: `/api/health`
   - Required env vars (`sync: false`): `NODE_ENV=production`, `PORT=5000`, `CORS_ORIGIN`, `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`.
3. **Frontend (Vercel — `client/`):**
   - Root Directory: `client/` | Build: `npm run build` (`next build --webpack`)
   - Required env vars: `API_SERVER_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`.
4. **Database & Provider Readiness:** Confirm MongoDB Atlas network access/IP allowlist, active AI provider quotas, and SMTP sender reputation.
5. **Rollback Plan:** Revert to previous Render/Vercel deployment snapshot or `git revert` the release commit if `/api/health` or smoke tests fail.

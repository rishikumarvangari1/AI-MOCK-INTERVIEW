# Backup, Restore & Disaster Recovery Runbook

## 1. MongoDB Atlas Snapshot & Restore
- **Backup:** In MongoDB Atlas → **Backup** (or `mongodump --uri="$MONGO_URI" --out=./backup-$(date +%F)`), take a snapshot before any schema migration.
- **Restore Test:** Restore into a separate staging cluster (`mongorestore --uri="$TEST_MONGO_URI" ./backup-...`) and run `npm run smoke:live` against staging before touching production.

## 2. Secret Rotation Checklist
If any `.env` file was ever exposed in Git history, rotate all credentials immediately:
1. **MongoDB Atlas:** Database Access → edit user password (or create new least-privilege user and delete old one), update `MONGO_URI` in Render & `server/.env`.
2. **JWT Secret:** Generate a new 64-char hex secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`), update `JWT_SECRET` in Render.
3. **AI Keys:** Revoke and regenerate `GEMINI_API_KEY`, `GROQ_API_KEY`, and `OPENROUTER_API_KEY`.
4. **Gmail SMTP:** Revoke the old App Password in Google Account → Security → App Passwords, generate a new one, and update `SMTP_PASSWORD` in Render.

## 3. Rollback Procedures
- **Vercel (Frontend):** Vercel Dashboard → Deployments → select previous green deployment → **Promote to Production**.
- **Render (Backend):** Render Dashboard → Events / Deploys → **Rollback** to previous healthy deploy.

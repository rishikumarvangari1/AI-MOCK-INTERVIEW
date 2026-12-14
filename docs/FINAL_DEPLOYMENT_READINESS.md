# Final Deployment Readiness — AI-MOCK-INTERVIEW

- **Render Blueprint (`render.yaml`):** `type: web`, `name: ai-mock-interview-server`, `runtime: node`, `rootDir: server`, `buildCommand: npm ci`, `startCommand: npm start`, `healthCheckPath: /api/health`.
- **Frontend Build (`client/`):** `next build --webpack` passes (`59 / 59` routes) and gracefully skips `/api/:path*` rewrites if `API_SERVER_URL` is unset.
- **Live Render Health Probe (`https://ai-mock-interview-wox9.onrender.com/api/health`):** Timed out after `15s` (`RENDER_UNREACHABLE: The operation has timed out` — Render free-tier sleeping/unreachable from probe; commits remain local and were **not** pushed or deployed).
- **Pre-Deploy Checklist:**
  1. Authorize and push local commits on `main` (`git push origin main`).
  2. Confirm Render env vars (`NODE_ENV=production`, `MONGO_URI` with `/ai_interview`, `JWT_SECRET`, `CORS_ORIGIN`, `FRONTEND_URL`, AI keys, SMTP creds).
  3. Confirm Vercel env vars (`API_SERVER_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`) and redeploy.

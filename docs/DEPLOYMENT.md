# Production Deployment Guide

## Architecture Overview

- **Frontend (`client/`):** Next.js 16 (React 19 + TypeScript + Tailwind CSS v4) — deploy on **Vercel**.
- **Backend (`server/`):** Node.js 20.19+ + Express 5 — deploy on **Render** or **Railway**.
- **Database:** Managed **MongoDB Atlas** (M0 free tier or M10+ dedicated cluster).

---

## 1. Deploy Backend (`server/`) on Render / Railway

1. Create a new Web Service connected to this repository with **Root Directory**: `server`.
2. Configure build & start commands:
   - **Build Command:** `npm ci`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set production environment variables (never commit secrets):
   - `NODE_ENV=production`
   - `PORT=5000` (or platform-injected `PORT`)
   - `CORS_ORIGIN=https://your-frontend.vercel.app`
   - `MONGO_URI=mongodb+srv://...`
   - `JWT_SECRET=<64-char random hex>`
   - `AI_PROVIDER_PRIMARY=gemini` (or `groq` / `openrouter`)
   - `GEMINI_API_KEY=...`
   - `GEMINI_MODEL=gemini-flash-lite-latest`
   - `GROQ_API_KEY=gsk_...`
   - `GROQ_MODEL=openai/gpt-oss-20b`
   - `OPENROUTER_API_KEY=...`
   - `SMTP_HOST=...`
   - `SMTP_PORT=587`
   - `SMTP_USER=...`
   - `SMTP_PASSWORD=...`
   - `SMTP_FROM=...`
   - `SMTP_FROM_NAME=AI Mock Interview` (optional sender display name)
   - `FRONTEND_URL=https://your-frontend.vercel.app`
4. Verify `GET https://<your-backend>/api/health` returns `"database": "Connected"` and `aiProviders` reflects configured providers.

---

## 2. Deploy Frontend (`client/`) on Vercel

1. Import the repository in Vercel with **Root Directory**: `client`.
2. Configure build commands:
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
3. Set environment variables:
   - `API_SERVER_URL=https://<your-backend-domain>` (Vercel proxies `/api/*` through the frontend origin so browser authentication does not depend on third-party cookies; the legacy `NEXT_PUBLIC_API_URL` is also accepted as a rewrite target)
   - `NEXT_PUBLIC_SITE_URL=https://<your-frontend-domain>`
4. Deploy and update `CORS_ORIGIN` on the backend to include your exact Vercel production URL.

The backend's `MONGO_URI` must point to the existing shared MongoDB database that contains the registered users. Do not use a local MongoDB or change the database name when deploying; separate database names have separate user records. `FRONTEND_URL` on the backend must be the Vercel site URL so reset links return to the correct app. SMTP credentials identify the sender; reset messages are sent to the email address of the matching registered account.

---

## 3. Production Security Checklist

- [ ] `NODE_ENV=production` enabled on backend (disables `devResetToken` preview in `/api/auth/forgot-password` and enforces strict CORS allowlist).
- [ ] `MONGO_URI` uses least-privilege Atlas database user and TLS.
- [ ] `JWT_SECRET` rotated with >= 256-bit cryptographically random key.
- [ ] Rate limiting thresholds tuned for expected user traffic.
- [ ] Real API keys are stored strictly in hosting provider secret managers, never in git or client bundles.

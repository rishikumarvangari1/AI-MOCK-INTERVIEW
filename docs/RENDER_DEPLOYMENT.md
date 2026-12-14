# Render Deployment Guide — AI-MOCK-INTERVIEW

## 1. Service Configuration (`render.yaml`)
- **Service Name:** `ai-mock-interview-server`
- **Root Directory:** `server`
- **Runtime:** `node` (`>=20.19.0`)
- **Build Command:** `npm ci`
- **Start Command:** `npm start` (`node src/index.js`)
- **Health Check Path:** `/api/health`

## 2. Required Production Environment Variables (Set in Render Dashboard)
- `NODE_ENV=production`
- `PORT=5000` (or Render-assigned `PORT`)
- `MONGO_URI` — MongoDB Atlas connection string with explicit database name before `?` (e.g., `/ai_interview?retryWrites=true&w=majority`)
- `JWT_SECRET` — Cryptographically random secret (`>= 32` characters)
- `CORS_ORIGIN` — Comma-separated allowed frontend origins (e.g., `https://<your-vercel-app>.vercel.app`)
- `CLIENT_URL` & `FRONTEND_URL` — Exact production HTTPS frontend URL
- `GEMINI_API_KEY` (primary), `GROQ_API_KEY` (fallback), `OPENROUTER_API_KEY` (fallback)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` *(for password reset emails)*

## 3. Vercel Frontend Configuration
- **Root Directory:** `client`
- **Environment Variables:** `NEXT_PUBLIC_API_URL`, `API_SERVER_URL`, `NEXT_PUBLIC_SITE_URL`

## 4. Health Verification & Troubleshooting
- Verify `GET https://<render-service>.onrender.com/api/health` returns `database: "Connected"` and expected `aiProviders` / `smtpConfigured` flags.
- If registration fails from Vercel with CORS or network errors, confirm `CORS_ORIGIN` on Render matches the exact Vercel domain and `API_SERVER_URL` is set on Vercel before redeploying.

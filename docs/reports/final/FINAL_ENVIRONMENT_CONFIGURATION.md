# Final Environment Configuration — AI-MOCK-INTERVIEW

> `.env` and `.env.local` are ignored by `.gitignore` and never committed. Only `.env.example` templates are tracked.

## Backend (`server/.env`)
- **Core:** `PORT` (`5000`), `NODE_ENV`, `MONGO_URI` (include `/<dbName>` before `?`), `JWT_SECRET` (`>= 32` chars prod / `>= 16` dev)
- **CORS / URLs:** `CORS_ORIGIN`, `CLIENT_URL`, `FRONTEND_URL` (`https://...` in prod)
- **AI Providers:** `AI_PROVIDER_PRIMARY` (`gemini`|`groq`|`openrouter`), `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`, `GROQ_MODEL`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`
- **SMTP / Email:** `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_FROM_NAME`, *(optional)* `EMAIL_API_URL`, `EMAIL_API_SECRET`

## Frontend (`client/.env.local`)
- `NEXT_PUBLIC_API_URL`, `API_SERVER_URL`, `NEXT_PUBLIC_SITE_URL`

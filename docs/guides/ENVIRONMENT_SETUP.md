# Environment Variable Setup — AI-MOCK-INTERVIEW

> **Security Rule:** Never commit `.env` or `.env.local` to Git. Use `server/.env.example` and `client/.env.example` as templates with placeholders only.

## 1. Backend (`server/.env`)

### Required
- `PORT`: Backend port (default `5000`)
- `NODE_ENV`: `development` | `production` | `test`
- `MONGO_URI`: MongoDB connection URI (include `/<database_name>` before `?` to avoid defaulting to `test`)
- `JWT_SECRET`: Random signing secret (`>= 16` chars dev, `>= 32` chars production)
- `CORS_ORIGIN` / `CLIENT_URL` / `FRONTEND_URL`: Allowed frontend origins (`https://...` in production)

### AI Providers (At least one recommended; offline engine fallback active otherwise)
- `AI_PROVIDER_PRIMARY`: `gemini` (default) | `groq` | `openrouter`
- `GEMINI_API_KEY`, `GEMINI_MODEL`
- `GROQ_API_KEY`, `GROQ_MODEL`
- `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`

### SMTP / Email (Required for live password-reset email delivery)
- `SMTP_HOST`, `SMTP_PORT` (`587`), `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_FROM_NAME`
- Optional HTTP relay fallback: `EMAIL_API_URL`, `EMAIL_API_SECRET`

## 2. Frontend (`client/.env.local`)
- `NEXT_PUBLIC_API_URL`: Backend base URL (e.g., `http://localhost:5000`)
- `API_SERVER_URL`: Server-side rewrite target for `/api/:path*`
- `NEXT_PUBLIC_SITE_URL`: Frontend public URL (e.g., `http://localhost:3000`)

## 3. Secret Rotation Checklist
If credentials were ever exposed in earlier history, rotate:
1. MongoDB Atlas database user password
2. `JWT_SECRET`
3. `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`
4. Gmail App Password / `SMTP_PASSWORD`

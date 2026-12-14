# Security Audit — AI-MOCK-INTERVIEW

## 1. Verified Controls
- **Authentication & Cookies:** `bcryptjs` password hashing, JWT (`jsonwebtoken`) signed with validated non-placeholder `JWT_SECRET` (`>= 16` chars dev, `>= 32` chars prod), `HttpOnly` `auth_token` cookie (`SameSite=None; Secure` in production), `POST /api/auth/logout` cookie clearing.
- **CSRF & CORS:** Cookie-authenticated mutating requests require allowed `Origin` + `X-Requested-With: XMLHttpRequest` (`app.js`); `Strict-Transport-Security` header enabled in production (`securityMiddleware.js`).
- **Rate Limiting & Brute-Force Protection:** Dedicated `authLimiter` (`30` req / 15 min) + general API rate limiter (`300` req / 15 min), plus 5-attempt lockout on 6-digit password-reset OTP.
- **Input, File Upload & Secret Safety:** Path-traversal filename rejection (`..`, `/`, `\`, `\0`) and magic-byte/size checks (`5 MB`) in `resumeRoutes.js` & `resumeParserService.js`; prompt delimiter sanitization (`sanitizePromptInput`) in `ai-provider.service.js`; sensitive fields (`password`, `authorization`, `apiKey`, `resumeText`) redacted in `logger.js`; `.env` files untracked and ignored by `.gitignore`.

## 2. Sign-Off Status
- **Local Security & Test Controls:** **PASS**
- **External Action Required:** Rotate any credentials previously exposed in earlier external history, and confirm production Render/Vercel env vars before deploying.

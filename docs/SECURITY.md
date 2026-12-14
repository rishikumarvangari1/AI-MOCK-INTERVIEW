# Security Policy & Controls

- **Authentication:** `HttpOnly` cookies (`SameSite=None; Secure` in production), strong `JWT_SECRET` validation (`>= 32` chars in prod, placeholder/weak secret rejection), `bcryptjs` password hashing.
- **CSRF & CORS:** Strict origin allow-list (`CORS_ORIGIN`, `CLIENT_URL`, `FRONTEND_URL`), `X-Requested-With` header, and origin checks on cookie-authenticated mutating requests.
- **Data Isolation:** All private queries filter by `req.user.id` from the verified JWT. Public profiles (`/p/:slug`) are OFF by default, `noindex`, and use an allow-list serializer.
- **Safe Code Execution:** Untrusted user code never executes on the Express/Render server.
- **Logging:** `server/src/utils/logger.js` redacts passwords, tokens, cookies, API keys, SMTP credentials, and resume text.

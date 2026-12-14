# Changelog — 25-Commit Verification Milestone

- **Audit & Cleanup:** Added `docs/PROJECT_AUDIT.md` and removed stale structure dumps and `.bak` artifacts from `server/`.
- **Frontend Hardening:** Added `client/app/dashboard/error.tsx` error boundary and made `client/next.config.ts` gracefully skip `/api/:path*` rewrites when `API_SERVER_URL` is unset.
- **Backend & Database Hardening:** Added `extractMongoDatabaseName()` warning in `server/src/config/env.js`, configured MongoDB pool/timeout options (`maxPoolSize: 10`, `minPoolSize: 1`, `socketTimeoutMS: 45000`) and `test` database warning in `server/src/config/db.js`.
- **Security Hardening:** Enabled `Strict-Transport-Security` header in production (`server/src/middleware/securityMiddleware.js`) and rejected path-traversal filenames (`..`, `/`, `\`, `\0`) in `server/src/routes/resumeRoutes.js`.
- **Test Coverage:** Expanded unit, integration, and `MongoMemoryServer` E2E journey (`JOURNEY 1–8`) tests to **128 / 128** passing backend tests across **18** suites, **50 × 3** domain verification, **30 / 30** evals, and **59 / 59** Next.js build routes.
- **Documentation:** Added `RENDER_DEPLOYMENT.md`, `ENVIRONMENT_SETUP.md`, `API_DOCUMENTATION.md`, `FEATURE_STATUS.md`, `SECURITY_AUDIT.md`, `TESTING_REPORT.md`, `KNOWN_LIMITATIONS.md`, and `FINAL_ACCEPTANCE_REPORT.md`.

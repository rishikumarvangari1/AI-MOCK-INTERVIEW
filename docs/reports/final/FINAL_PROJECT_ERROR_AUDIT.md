# Final Project Error Audit — AI-MOCK-INTERVIEW

| Issue ID | File Path | Error Description | Root Cause | Severity | Correction | Verification | Status |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :---: |
| ERR-01 | `client/next.config.ts` | Production `next build` threw if `API_SERVER_URL` / `NEXT_PUBLIC_API_URL` was unset | Hard `throw new Error(...)` inside `rewrites()` | **HIGH** | Warn and return `[]` when unset | `npm run build -- --webpack` (`59/59`) | **FIXED** |
| ERR-02 | `client/app/dashboard/error.tsx` | No route-level dashboard error boundary | Missing `error.tsx` inside `client/app/dashboard/` | **MEDIUM** | Created `DashboardError` recovery component | `tsc --noEmit`, `eslint`, `next build` | **FIXED** |
| ERR-03 | `server/src/config/env.js` | `MONGO_URI` omitting DB name defaulted silently to `test` | No DB-path check in `validateConfig()` | **HIGH** | Added `extractMongoDatabaseName()` warning | `tests/phase1.test.js` | **FIXED** |
| ERR-04 | `server/src/config/db.js` | Missing explicit MongoDB pool/socket timeouts and `test` DB runtime warning | Default Mongoose options only | **MEDIUM** | Added `maxPoolSize: 10`, `minPoolSize: 1`, `socketTimeoutMS: 45000`, `test` warning | `tests/phase1.test.js`, `tests/e2e_journeys.test.js` | **FIXED** |
| ERR-05 | `server/src/middleware/securityMiddleware.js` | Missing `Strict-Transport-Security` header in production | HSTS omitted in `securityHeaders()` | **MEDIUM** | Added HSTS header when `NODE_ENV=production` | `tests/phase1.test.js` | **FIXED** |
| ERR-06 | `server/src/routes/resumeRoutes.js` | `fileFilter` checked extension without blocking path traversal chars | Missing `/[\0/\\]/` and `..` check | **HIGH** | Rejected invalid/traversal filenames in `fileFilter` | `tests/phase3.test.js` (`400`) | **FIXED** |
| ERR-07 | `server/` | Stale `.bak` & structure dump files (`security-ui-csrf-backups/`, `*-structure.txt`) | Leftover patch artifacts | **LOW** | Removed stale dumps & `.bak` files | `git status` clean | **FIXED** |
| ERR-08 | `server/.env` / Render / Atlas | External live Render health timed out (`15s`); live Gmail inbox & external AI keys not live-tested | External hosting / credentials outside local sandbox | **EXTERNAL** | Documented in `FINAL_DEPLOYMENT_READINESS.md` & `SMTP_CONFIGURATION_AND_TESTING.md` | Non-destructive probe | **BLOCKED (External)** |

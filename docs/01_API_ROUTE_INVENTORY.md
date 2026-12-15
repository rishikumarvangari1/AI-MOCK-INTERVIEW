# 01 — API & Route Inventory (`AI-MOCK-INTERVIEW`)

- **Frontend Routes:** `57` `page.tsx` routes (`59` Next.js build routes including `/_not-found` and `/p/[slug]`).
- **Backend Endpoints:** `189` total (`186` `router.*` definitions across `19` route files in `server/src/routes/` + `/`, `/api/health`, `/api/version`, `/api/domains` in `server/src/app.js`).
- **Frontend ↔ Backend Cross-Check:** `118` unique `/api/...` paths referenced in `client/` → **0 unmatched** prefixes (`UNMATCHED_CLIENT_API_PREFIXES=0`).

## Mounted Express Route Prefixes (`server/src/app.js`)
| Prefix | Route File | Auth / Role |
| :--- | :--- | :--- |
| `/api/health`, `/api/version`, `/api/domains` | `app.js` | Public |
| `/api/auth` | `auth.js` | Public (`register`, `login`, `logout`, `forgot/reset`), Auth (`GET /me`) |
| `/api/profile` | `profileRoutes.js` | Authenticated (`authMiddleware`) |
| `/api/dashboard` | `dashboardRoutes.js` | Authenticated (`authMiddleware`) |
| `/api/interviews` | `interviewRoutes.js` | Authenticated (`authMiddleware`, ObjectId validated) |
| `/api/resume` | `resumeRoutes.js` | Authenticated (`authMiddleware`, `multer` 5 MB + traversal guard) |
| `/api/career`, `/api/jobs`, `/api/resume-builder`, `/api/notifications`, `/api/analytics`, `/api/assistant`, `/api/learning-lab`, `/api/workspace` | Respective route files | Authenticated (`authMiddleware`) |
| `/api/part-d`, `/api/part-e`, `/api/part-f`, `/api/part-g`, `/api/part-h` | `part*Routes.js` | Authenticated (`authMiddleware`; `/api/part-d/p/:slug` public opt-in profile) |
| `/api/admin` | `adminRoutes.js` | Authenticated + `requireRole("admin")` |

# 03 — RBAC Authorization Report (`AI-MOCK-INTERVIEW`)

- **Affected Files:** `server/src/routes/adminRoutes.js`, `server/src/controllers/adminController.js`, `server/src/middleware/authMiddleware.js`, `server/src/middleware/securityMiddleware.js`, `server/src/routes/challengeRoutes.js`, `server/src/routes/recruiterRoutes.js`.
- **Verified Results (`prompt3_security_adversarial.test.js`, `phase6_7.test.js`, `prompt2_advanced_features.test.js`):**
  - Student (`role: "student"`) calling `/api/admin/users` → `403 Forbidden`.
  - Admin (`role: "admin"`) calling `/api/admin/users` → `200 OK`; self-demotion blocked.
  - Signup body `{ role: "admin" }` → ignored, account created as `"student"`.
  - Cross-user IDOR on `/api/interviews/:id`, `/api/recruiter/:id`, `/api/challenges/:id` → `403`/`404` denied.
- **Status:** **PASS**

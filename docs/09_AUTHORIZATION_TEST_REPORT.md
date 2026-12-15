# 09 — Authorization & Access Control Test Report

## Backend RBAC & Ownership Isolation
| Control | Automated Test Evidence | Status |
|---|---|---|
| **Unauthenticated Rejection (`401`)** | Missing/tampered/expired/`alg:none`/`HS512` JWTs rejected by `authMiddleware.js` (`prompt3_security_adversarial.test.js`, `prompt9_security_reliability.test.js`) | **PASS** |
| **Signup Privilege Escalation Guard** | `POST /api/auth/register` ignores client `role: "admin"` and assigns `"student"` (`prompt3_security_adversarial.test.js`) | **PASS** |
| **Admin RBAC (`requireRole("admin")`)** | `/api/admin/overview`, `/users`, `/users/:id/role`, `/interviews`, `/question-bank`, `/audit-logs` return `403` for `student` and `200` for `admin`; self-demotion blocked (`phase6_7.test.js`, `prompt6_feature_gaps.test.js`) | **PASS** |
| **Cross-User IDOR Prevention** | `userB` blocked from reading/modifying/deleting `userA` interviews, resumes, recruiter sessions, and peer challenges (`e2e_journeys.test.js` Journey 7, `prompt2_advanced_features.test.js`, `prompt3_security_adversarial.test.js`) | **PASS** |

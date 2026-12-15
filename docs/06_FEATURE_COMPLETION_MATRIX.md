# 06 — Feature Completion Matrix (`AI-MOCK-INTERVIEW`)

Status legend: **PASS** | **FAIL** | **PARTIAL** | **BLOCKED** | **NOT APPLICABLE**

## A. User Management
| Feature | Frontend | Backend | Database / External | Status | Evidence |
|---|---|---|---|---|---|
| Registration | `/register` | `POST /api/auth/register` | `User` (`bcrypt`, unique `email`) | **PASS** | `e2e_journeys.test.js`, `prompt3_security_adversarial.test.js` (`137/137` suite) |
| Login | `/login` | `POST /api/auth/login` | `User` + JWT + `HttpOnly` cookie | **PASS** | `e2e_journeys.test.js`, `prompt3_security_adversarial.test.js` |
| Logout | Header / `/dashboard/settings` | `POST /api/auth/logout` | Clears `auth_token` cookie (stateless Bearer JWT noted in Remaining Gaps) | **PASS** | `e2e_journeys.test.js` (Journey 6) |
| Session handling | `Authcontent.tsx`, `ProtectedRoute.tsx` | `GET /api/auth/me`, `authMiddleware.js` | `User` lookup + role check | **PASS** | `prompt3_security_adversarial.test.js`, `csrf_cookie_auth.test.js` |
| Profile editing | `/dashboard/profile` | `GET/PATCH /api/profile` | `User` profile fields | **PASS** | `phase2.test.js` |
| Account settings | `/dashboard/settings` | `PATCH /api/profile/consent` | `User` consent & theme/accent preferences | **PASS** | `phase2.test.js`, `client` build `61/61` |
| Password changes (authenticated) | `/dashboard/settings` Change Password form | `POST /api/auth/change-password` | `User` password re-hash + `Activity` | **PASS** | `prompt6_feature_gaps.test.js` (newly implemented & verified) |
| Password recovery | `/forgot-password`, `/reset-password` | `POST /api/auth/forgot-password`, `/verify-reset-otp`, `/verify-reset-token`, `/reset-password` | Hashed token/OTP + SMTP (`BLOCKED` on live Gmail inbox) | **PARTIAL** | `wave_upgrade.test.js`, `prompt3_security_adversarial.test.js` (token/OTP logic **PASS**; live Gmail delivery **BLOCKED**) |
| Account deletion | `/dashboard/profile` | `DELETE /api/profile` | Cascading removal of user data & `Activity` | **PASS** | `e2e_journeys.test.js`, `profileController` activity deletion test |
| Input validation | Zod/HTML + client checks | `authController.js`, `securityMiddleware.js` | Rejects malformed email, weak/oversized passwords, NoSQL ops | **PASS** | `prompt3_security_adversarial.test.js` |
| Duplicate account prevention | `/register` error banner | `User.findOne` + `11000` -> `409` | Unique MongoDB index on `User.email` | **PASS** | `prompt3_security_adversarial.test.js` (`[201, 409]`) |

## B. Interview Management
| Feature | Frontend | Backend | Database / External | Status | Evidence |
|---|---|---|---|---|---|
| Create & start interview | `/dashboard/interview` | `POST /api/interviews/start`, `/preview` | `Interview` (`mongo` + AI / `fallback_bank`) | **PASS** | `phase4.test.js`, `e2e_journeys.test.js` |
| Select domain / difficulty / type | `/dashboard/interview` | `domains.js` (`50 × 3`), `interviewcontroller.js` | `Interview.domain`, `difficulty`, `interviewType` | **PASS** | `verify:domains` (`50 × 3`), `phase1.test.js` |
| Submit answers & save responses | `/dashboard/interview` | `PUT /answers`, `POST /answer` | `Interview.answers`, `evaluations`, autosave | **PASS** | `phase4.test.js`, `live_interview_upgrade.test.js` |
| Resume interrupted interviews | `/dashboard/history` (`Resume` link -> `/dashboard/interview?id=...`) | `GET /api/interviews/:interviewId` | `Interview` ownership + incomplete state | **PASS** | `history/page.tsx`, `phase4.test.js` |
| Complete interview & generate results | `/dashboard/interview` | `POST /complete` / `/submit`, `GET /results` | `buildStructuredReport`, `Interview.report` | **PASS** | `phase4.test.js`, `live_interview_upgrade.test.js` |
| View previous interviews | `/dashboard/history` | `GET /api/interviews/history` | Paginated `Interview` queries | **PASS** | `e2e_journeys.test.js`, `phase4.test.js` |
| Delete interviews | `/dashboard/history` | `DELETE /api/interviews/:interviewId` | Owner-only `Interview` deletion | **PASS** | `phase4.test.js` |

## C. Advanced Features
| Feature | Frontend | Backend | Database / External | Status | Evidence |
|---|---|---|---|---|---|
| Adaptive Interview Engine | `/dashboard/interview` | `computeNextAdaptiveDifficulty`, `interviewcontroller.js` | `Interview.currentDifficulty` | **PASS** | `prompt2_advanced_features.test.js` |
| Placement Readiness Engine | `/dashboard`, `/dashboard/career` | `dashboardController.js`, `careerController.js` | Stored interviews + resume ATS + profile | **PASS** | `phase2.test.js`, `phase6_7.test.js` |
| AI Recruiter Simulator | `/dashboard/recruiter` | `/api/recruiter/*`, `recruiterController.js` | `RecruiterSession` | **PASS** | `prompt2_advanced_features.test.js` |
| Peer Challenge Arena | `/dashboard/arena` | `/api/challenges/*`, `challengeController.js` | `PeerChallenge` | **PASS** | `prompt2_advanced_features.test.js` |
| Advanced login security | `/login`, `/dashboard/settings` | `securityMiddleware.js`, `authController.js` | `HttpOnly` cookie, CSRF, rate limiters, NoSQL guard | **PASS** | `prompt3_security_adversarial.test.js`, `csrf_cookie_auth.test.js` |
| Role-based access control (RBAC) | `/admin`, `ProtectedRoute requireAdmin` | `requireRole("admin")`, `adminRoutes.js` | `User.role` (`student` vs `admin`) | **PASS** | `phase6_7.test.js`, `prompt3_security_adversarial.test.js`, `prompt6_feature_gaps.test.js` |

## D. Resume Features
| Feature | Frontend | Backend | Database / External | Status | Evidence |
|---|---|---|---|---|---|
| Resume upload & file validation | `/dashboard/resume` | `POST /api/resume/upload` (`multer`, magic-byte/path filter) | `Resume` (`pdf`/`docx`/`txt`, 5 MB cap) | **PASS** | `phase3.test.js` |
| Text extraction | `/dashboard/resume` | `resumeParserService.js` | Extracted `rawText` stored in `Resume` | **PASS** | `phase3.test.js` |
| Resume analysis & skill identification | `/dashboard/resume` | `POST /api/resume/analyze` | `resumeScoringService.js` + `Resume.analysis` | **PASS** | `phase3.test.js` |
| Missing-skill & JD matching | `/dashboard/resume`, `/dashboard/tailor-workshop` | `POST /api/resume/match-jd` | Deterministic TF-IDF + keyword taxonomy | **PASS** | `phase3.test.js`, `part_e_features.test.js` |
| Feedback & bullet rewrites | `/dashboard/resume` | `POST /api/resume/rewrite` | `aiService` / fallback rewrites (`F79` anti-fabrication) | **PASS** | `phase3.test.js` |

## E. Analytics
| Feature | Frontend | Backend | Database / External | Status | Evidence |
|---|---|---|---|---|---|
| Interview history & trends | `/dashboard/analytics`, `/dashboard/history` | `GET /api/analytics/overview`, `GET /api/interviews/analytics` | `Interview` & `Resume` aggregations | **PASS** | `wave_upgrade.test.js`, `live_interview_upgrade.test.js` |
| Topic-wise scores, strengths & weaknesses | `/dashboard/analytics`, `/dashboard/interview` | `buildStructuredReport`, `analyticsController.js` | `Interview.evaluations`, `skillGaps` | **PASS** | `phase4.test.js`, `live_interview_upgrade.test.js` |
| Progress tracking & dashboard accuracy | `/dashboard`, `/dashboard/journey` | `GET /api/dashboard/summary` | Empty-state safe real DB counts | **PASS** | `phase2.test.js`, `e2e_journeys.test.js` |

## F. Administration
| Feature | Frontend | Backend | Database / External | Status | Evidence |
|---|---|---|---|---|---|
| User management & role permissions | `/admin` | `GET /api/admin/users`, `PATCH /api/admin/users/:userId/role` | `User`, self-demotion guard | **PASS** | `phase6_7.test.js` |
| Interview monitoring | `/admin` Interview Monitoring table | `GET /api/admin/interviews` | `Interview` + `User` join (`status`/`domain` filter) | **PASS** | `prompt6_feature_gaps.test.js` (newly implemented & verified) |
| Administrative dashboards & restricted ops | `/admin` | `GET /api/admin/overview`, `/question-bank` | `requireRole("admin")` | **PASS** | `phase6_7.test.js`, `wave_upgrade.test.js` |
| Audit logs | `/admin` | `GET /api/admin/audit-logs` | `AdminAuditLog` | **PASS** | `wave_upgrade.test.js` |

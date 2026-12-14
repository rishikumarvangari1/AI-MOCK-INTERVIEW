# AI Mock Interview - Production Readiness Verification

Updated: 2026-12-10

## Executive decision

**BLOCKED - The application is not verified as 100% production-ready.** The Vercel API 404 and a production authentication rate-limit defect are fixed and deployed. Both production hosts serve commit `d475262`; a complete browser interview returned a persisted assessment, and a 56-static-route browser sweep completed without page errors or HTTP page failures. The full feature set, all AI-provider fallbacks, SMTP, and operational recovery procedures remain unverified.

Local test success and a single production workflow do not prove every feature works perfectly.

## Status summary

| Category | Status | Evidence |
|---|---|---|
| A. Local source-code verification | PASS | API routing, account-deletion activity cleanup, and the auth-session rate-limit fix are in source; focused regression tests cover the changed behavior. |
| B. Local builds and automated tests | PASS | Backend `npm test`: 103 passed, 0 failed, 0 skipped after adding the valid-PDF resume regression. Frontend lint, TypeScript, and production build passed; 59 pages generated. Both dependency audits reported 0 vulnerabilities. |
| C. Existing hosted production | PASS | Vercel and Render health/version routes respond; health reports MongoDB connected. Interview, resume, profile, export, secondary APIs, 56 static routes, 17 authenticated routes, and desktop/tablet/mobile public-page checks passed. Synthetic accounts were deleted. |
| C. Existing hosted production | PASS | Vercel and Render health/version routes respond; health reports MongoDB connected. Interview, resume, profile, export, secondary APIs, 56 static routes, 17 authenticated routes, and desktop/tablet/mobile public-page checks passed. Synthetic accounts were deleted. |
| D. Latest source deployed | PASS | Vercel and Render serve `673ba3dab38b216b26acde011adc121f7a577777`. SMTP origin and 587/465 fallback fixes are deployed. |
| E. Full production acceptance | BLOCKED | Live provider outage/failout injection, backup/restore, rollback, and production Gmail SMTP delivery remain unverified. |

## Vercel API 404: root cause and resolution

Before release, Vercel's `/api/health`, `/api/domains`, and `/api/version` returned Vercel's 404 page. The active deployment was based on an older GitHub commit that did not contain the current Next.js `/api/:path*` rewrite to the backend. The backend itself had the corresponding API routes; this was deployment/source drift, not a missing backend health handler.

The current frontend configuration, including the API rewrite, was published. After deployment, all three routes returned HTTP 200 through the Vercel production URL. No Vercel environment variable was changed.

## Production endpoint verification

Verified after deployment of commit `d475262`:

| Target | Result |
|---|---|
| Vercel frontend `/` | HTTP 200 |
| Vercel `/api/health` | HTTP 200; `success: true`, database `Connected` |
| Vercel `/api/domains` | HTTP 200; 50 domains |
| Vercel `/api/version` | HTTP 200; commit matches `d475262` |
| Render `/api/health` | HTTP 200; `success: true`, database `Connected` |
| Render `/api/domains` | HTTP 200; 50 domains |
| Render `/api/version` | HTTP 200; commit matches `d475262` |
| Render CORS preflight from the Vercel origin | HTTP 204; exact origin allowed, credentials and required methods/headers present |

The production health response reports Gemini as the primary AI provider and reports Gemini, Groq, and OpenRouter as configured. No secret values were read or printed.

## Controlled production workflow

A synthetic, disposable account was created through the production API and removed after testing. No existing user records were used. The workflow exercised:

- Registration: HTTP 201.
- Case-normalized login and authenticated profile: HTTP 200.
- Structured interview creation: HTTP 201; the response reported `questionSource: ai`.
- Interview persistence/readback and history: HTTP 200.
- Answer save: HTTP 200.
- Interview submission/evaluation: HTTP 200; completed result returned with score 17.
- Interview deletion and account deletion: HTTP 200.
- Post-deletion checks: account lookup returned 404 and the account's activity record count was 0.

This verified real production MongoDB create/read/update/delete behavior for the tested account and interview. Successful AI-backed generation and evaluation were observed; the API did not identify which provider served that individual request, so provider attribution is not independently proven. Live Groq/OpenRouter fallback was not forced.

A separate browser test completed a five-question Full Stack interview. The results page showed `62.6/100`, displayed five question results, and remained available after a page reload. The account was deleted through the production profile UI; the deletion request returned HTTP 200 and the browser returned to the login page.

A separate disposable account completed resume upload and AI ATS analysis in production. Registration returned HTTP 201, TXT upload returned HTTP 201, resume readback returned HTTP 200 with a persisted resume ID, AI ATS analysis returned HTTP 200 with an overall score of 35, and account deletion returned HTTP 200.

## PDF resume parsing defect and fix

Production browser verification found that a valid text-based PDF resume returned HTTP 422 with `PARSE_FAILED`, while DOCX and the parser unit suite passed. Direct canonical-source parsing also showed the old `pdf-parse` path could fail even though the PDF contained extractable text.

Fix applied locally:
- PDF parsing now tries `pdf-parse` first.
- If parsing throws or yields fewer than 30 readable characters, it falls back to `pdfjs-dist/legacy/build/pdf.mjs`.
- A valid text-based PDF resume regression test was added.
- Backend suite increased from 102 to 103 tests.
- Both canonical and isolated source copies pass 103/103 tests.
- Direct PDF and DOCX fixture extraction passed locally.

Live verification after commit/push/deployment:
- Vercel `/api/version`: commit `126e7ebfb366c43aa16e4da38413603dd3aeb816`.
- Render `/api/version`: same commit.
- A valid text-based PDF uploaded through the production browser workflow returned HTTP 201.
- `/api/resume/me` returned HTTP 200 and read back the PDF as version 1.
- The synthetic account was deleted through the production profile UI with HTTP 200.

## SMTP password-reset delivery verification

Verified with the configured production Gmail SMTP account:
- SMTP configuration: PASS.
- Local SMTP handshake/authentication: PASS.
- Direct real Gmail send to a Gmail plus-address: PASS; the message arrived in the Inbox.
- SMTP unit tests: PASS, including recipient acceptance/rejection and production reset-link origin handling.
- SMTP 587-to-465 fallback implementation: PASS in local deterministic tests.
- Synthetic Gmail plus-account registration and cleanup: PASS; account deletion returned HTTP 200 and MongoDB lookup confirmed deletion.

Production application failure found:
- Render logs recorded `auth_forgot_password_email_failed` with `ETIMEDOUT` for production forgot-password requests.
- The failure occurred for both SMTP ports 587 and 465; the 587-to-465 fallback completed in approximately 20 seconds and still failed.
- A fresh synthetic account received a stored reset hash and 30-minute expiry, proving the forgot endpoint generated a token, but no application-generated reset email arrived in the Inbox.
- The direct configured-Gmail send arrived, so SMTP credentials can authenticate and send when executed outside the Render runtime.
- The exact blocker is Render outbound SMTP network connectivity, not a missing secret or Gmail recipient acceptance.

Required external infrastructure fix:
- Upgrade Render or use an outbound SMTP network plan that permits ports 587/465, or
- Provide an authorized Gmail SMTP relay/transactional relay reachable by the hosted backend.

Until production forgot-password delivery is observed in Gmail and the database-backed reset link is successfully opened/reset, SMTP inbox delivery is BLOCKED.

The final verification pass created another disposable account and verified profile updates and JSON data export:
- Profile update: HTTP 200.
- Data export: HTTP 200, `application/json`, 747-byte synthetic archive.
- Bookmark creation: HTTP 201.
- Study-plan task creation: HTTP 201.
- Note creation: HTTP 201.
- Flashcard creation: HTTP 201.
- STAR-story creation: HTTP 201.
- Account deletion: HTTP 200.

An additional synthetic account sweep returned HTTP 200 for profile, dashboard summary, notifications, analytics, bookmarks, study-plan, flashcards, achievements, notes, stories, mastery, mistakes, AI usage, journey timeline, daily-question, career cases, AI routing, and domain events. Two earlier 400 responses were caused by malformed synthetic test payload field names; valid bookmark and study-plan payloads passed HTTP 201.

## Browser checks

- All 56 static frontend page routes returned without an HTTP page failure; no uncaught JavaScript page errors were observed.
- Final production sweep: 56 route/page results and 17 selected authenticated routes returned HTTP 200.
- Final synthetic registration returned HTTP 201 and account deletion returned HTTP 200.
- All 56 frontend routes returned HTTP 200 in a final authenticated production sweep.
- Nine public routes returned HTTP 200 at 1440px, 768px, and 390px widths; all 27 viewport/route combinations had no measured horizontal overflow.
- Final browser sweep tested 45 responsive public-route combinations across mobile, tablet, laptop, desktop, and wide desktop with no HTTP failures or horizontal overflow.
- Final browser sweep tested 17 authenticated dashboard routes and 11 secondary API reads with HTTP 200.
- The logged-out `/api/auth/me` session check returned its expected HTTP 401. The browser records this as a resource error, with no uncaught JavaScript page error.
- The authenticated five-question browser interview completed, rendered its scored assessment, and survived reload.
- A production route sweep initially exposed that `GET /api/auth/me` hit the stricter 30-request authentication-attempt limit. After the fix was deployed, the 56-route sweep completed without a 429 response, and the authenticated dashboard remained available.
- A `/api/resume/me` 404 was originally observed while using an account with no uploaded resume. A follow-up synthetic account uploaded and analyzed a resume successfully.
- Synthetic browser-account deletion returned HTTP 200 and redirected to login. No unrelated account or production data was changed.

## Local verification

| Check | Status | Evidence and limits |
|---|---|---|
| Backend automated suite | PASS | 103 passed, 0 failed, 0 skipped, including the 35-request session-read regression, credential-attempt throttling, 20-question regressions, account-activity cleanup, and valid-PDF extraction regression. |
| Frontend lint | PASS | Completed without lint errors. |
| Frontend TypeScript check | PASS | Completed without type errors. |
| Frontend production build | PASS | Build completed and generated 59 pages. |
| Backend dependency audit | PASS | 0 vulnerabilities. |
| Frontend dependency audit | PASS | 0 vulnerabilities. |
| Domain verification | PASS | 50 domains x 3 levels passed. |
| Curated documentation links | PASS | Five selected links returned HTTP 200; this is not a full external-link crawl. |
| Local Gemini/Groq/OpenRouter smoke calls | PASS | Earlier synthetic provider smoke calls each returned a response; this does not prove production fallback behavior. |
| Final load smoke test | PASS | 2700 `/api/domains` requests; p95 23 ms; 0 non-2xx responses; 0 errors. |
| Real provider smoke checks | PASS | Gemini, Groq, and OpenRouter passed real PONG/provider checks; OpenRouter passed with model fallback from empty model responses. |
| Golden/red-team evaluation | PASS | 30/30 prompt-injection, XSS, SSRF, and safety checks passed. |
| Real provider connectivity | PASS | Gemini, Groq, and OpenRouter each passed real PONG/provider checks. OpenRouter was retried successfully after empty first-model responses. |

The production account-deletion handler now removes user-scoped activity records in addition to interviews and resumes. The focused regression is in [profile_delete_activity.test.js](./server/tests/profile_delete_activity.test.js); the handler change is in [profileController.js](./server/src/controllers/profileController.js).

The auth-attempt limiter no longer counts `GET /api/auth/me`, which server-side rendering calls during normal navigation. Credential-submission routes remain rate limited. The change is in [app.js](./server/src/app.js) and is covered by [auth_session_rate_limit.test.js](./server/tests/auth_session_rate_limit.test.js).

## Remaining blockers and unverified areas

- Production verification of every feature workflow, including resume upload/analysis, exports, profile updates, labs, career tools, notifications, and responsive layouts. The 56-route check verifies route responses, not every workflow.
- Live Groq/OpenRouter fallback under primary-provider failure, plus live rate-limit, timeout, and invalid-key behavior. These were not induced in production.
- Production provider attribution for the observed AI response.
- SMTP delivery is explicitly outside scope. No SMTP configuration was changed and no email was sent. The health endpoint reports an SMTP-configured boolean; no SMTP credentials or settings were inspected.
- Broader production monitoring, backup/restore, and deployment rollback procedures were not exercised.
- Live provider-outage/failover injection was not performed in production; required access is explicit staging or fault-injection authorization with rollback.
- MongoDB backup/restore execution requires authorized Atlas backup/restore access and a staging or synthetic-only restore destination.
- Vercel rollback execution requires deployment-history and rollback authorization in a preview/staging environment.
- Render rollback execution requires deployment-history and rollback authorization in a staging or preview environment.

## Release and authorization record

- GitHub push: **PASS** - commits `4cd4abb`, `b8701a7`, `d475262`, and `126e7eb` were pushed to `main`.
- Vercel deployment: **PASS** - production version endpoint reports `126e7ebfb366c43aa16e4da38413603dd3aeb816`.
- Render deployment: **PASS** - production version endpoint reports `126e7ebfb366c43aa16e4da38413603dd3aeb816`.
- Production test data: synthetic API and browser accounts/interviews were deleted; API-test activity cleanup was verified at zero.
- SMTP: no configuration or send performed.
- Secrets: no values printed or changed.

## Final acceptance decision

**BLOCKED - Not 100% production-verified.** Core source, production core workflows, direct Gmail authentication, and inbox delivery testing passed. The Render-hosted forgot-password send is blocked by outbound SMTP `ETIMEDOUT` on ports 587 and 465, so a database-backed reset email has not reached the Inbox. Provider-failover and operational recovery remain additional blockers.

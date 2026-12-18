# API Documentation — AI-MOCK-INTERVIEW

Base URL (local): `http://localhost:5000`

## 1. Health & Catalog
- `GET /api/health` — Returns backend status, MongoDB state (`Connected`/`Disconnected`), SMTP readiness, AI provider readiness, and feature flags.
- `GET /api/version` — Returns service name, version, Node.js version, commit, and start timestamp.
- `GET /api/domains` — Returns the canonical `50`-domain catalog (`beginner`, `intermediate`, `advanced`).

## 2. Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a `student` account (`name`, `email`, `password`, optional `confirmPassword`). Sets `HttpOnly` `auth_token` cookie and returns JWT.
- `POST /api/auth/login` — Authenticate and issue JWT + `auth_token` cookie.
- `POST /api/auth/logout` — Clears `auth_token` cookie.
- `GET /api/auth/me` — Returns sanitized authenticated user profile.
- `POST /api/auth/forgot-password`, `/verify-reset-token`, `/reset-password` — 15-minute single-use token / 6-digit OTP recovery flow.

## 3. Core Platform Routes (Authenticated)
- `/api/profile` (`GET`, `PATCH`, `DELETE`), `/api/profile/consent`, `/api/profile/export`, `/api/profile/activity`
- `/api/dashboard/summary`
- `/api/interviews/start`, `/:id`, `/:id/answer`, `/:id/complete`, `/history`
- `/api/resume/upload` (`.pdf`, `.docx`, `.txt`, max 5 MB, path-traversal guarded), `/me`, `/history`, `/compare`, `/analyze`, `/match-jd`, `/rewrite`
- `/api/career/*`, `/api/jobs/*`, `/api/resume-builder/*`, `/api/notifications/*`, `/api/analytics/overview`, `/api/assistant/*`, `/api/learning-lab/*`, `/api/workspace/*`
- `/api/part-d/*`, `/api/part-e/*`, `/api/part-f/*`, `/api/part-g/*`, `/api/part-h/*`
- `/api/admin/*` (`ADMIN` role required)

# ADR-001: HttpOnly Cookie Auth & Multi-Provider AI Failover

- **Date:** 2026-12-06
- **Status:** Accepted

## Context
1. Storing JWTs in `localStorage` exposes session tokens to XSS.
2. Free-tier AI APIs (Gemini, Groq, OpenRouter) experience rate limits and transient outages.

## Decision
1. Authenticate browser requests with `HttpOnly` cookies (`credentials: "include"`) plus `X-Requested-With: XMLHttpRequest` and explicit `CORS_ORIGIN` allowlists (`server/src/config/env.js`).
2. Route AI calls through a single adapter (`server/src/services/ai/ai-provider.service.js`) with bounded retries, Gemini -> Groq -> OpenRouter failover, and deterministic offline fallbacks.

## Consequences
- Production deployments must set `CORS_ORIGIN` on Render and `NEXT_PUBLIC_API_URL` on Vercel before building.
- Offline and unit tests run deterministically without live AI keys.

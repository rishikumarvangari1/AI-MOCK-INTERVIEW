# 09 — Reliability & Failure-Recovery Report

## Failure Modes Tested & Verified
1. **AI Provider Timeouts & Outages:** `gemini.service.js` and `openrouter.service.js` fail fast on `TimeoutError`/`AbortError` with `AI_TIMEOUT` (`504`, `retryable: true`); `askAI` retries retryable failures with exponential backoff and cascades across `gemini -> groq -> openrouter`; when all providers fail, interview generation recovers via `questionBank.js` (`questionSource: "fallback_bank"`, `e2e_journeys.test.js` Journey 8, `prompt7_ai_quality.test.js`).
2. **Malformed Client & AI Payloads:** `errorHandler` catches malformed request JSON (`400 INVALID_JSON`) and oversized payloads (`413 PAYLOAD_TOO_LARGE`); `extractJson` handles fenced/embedded JSON and throws `AI_INVALID_JSON` / `AI_EMPTY_RESPONSE` on invalid LLM output.
3. **Interrupted Interviews:** In-progress answers persist via `PUT /api/interviews/:interviewId/answers` and resume cleanly via `/dashboard/history` -> `/dashboard/interview?id=<id>` (`phase4.test.js`, `live_interview_upgrade.test.js`).
4. **Structured Logging Without Secret Leakage:** Request lifecycle and errors log `requestId`, `method`, `path`, `statusCode`, `durationMs`, and `userId` (`logger.js`) without logging passwords, tokens, or API keys.

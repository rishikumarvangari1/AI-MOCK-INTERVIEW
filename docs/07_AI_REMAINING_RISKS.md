# 07 — AI Remaining Risks & Honest Gaps

1. **Live External LLM Provider Verification (`BLOCKED` offline):** While provider request shapes, timeouts, retries, cascade fallback, and JSON extraction are verified via deterministic mocks, live responses from Gemini, Groq, and OpenRouter endpoints must be verified in an environment with active API keys and outbound network access (`GET /api/health` / `testProvider()`).
2. **LLM-as-a-Judge Calibration:** Scoring rubric weights (`50/20/15/10/5`) and thresholds are deterministically enforced in code once an LLM returns sub-scores, but the sub-scores themselves depend on live LLM prompt adherence when live AI is active.
3. **Token & Cost Telemetry:** Request-level latency is logged (`logger.js`), and `maxTokens` / `sanitizePromptInput` caps bound prompt and completion sizes, while per-user token billing caps depend on configured provider quotas.

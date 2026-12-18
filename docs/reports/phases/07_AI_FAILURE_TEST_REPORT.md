# 07 — AI Failure & Edge-Case Test Report (Mocked)

All software resilience and failure-handling tests below were executed with deterministic `fetch` / `setProviderOverride` mocks (`server/tests/prompt7_ai_quality.test.js`, `e2e_journeys.test.js`, `evals/runEval.js`):

| Scenario Tested | Expected Behavior | Observed Result |
|---|---|---|
| **Provider Timeout (`TimeoutError` / `AbortError`)** | Fail fast with `AI_TIMEOUT` (`504`, `retryable: true`) without 4x model loop | **PASS** (`1` fetch attempt, `AI_TIMEOUT`) |
| **Invalid API Key (`401`/`403`)** | Throw `AI_INVALID_API_KEY` with `retryable: false`, stop retrying immediately | **PASS** (`1` attempt, non-retryable) |
| **Rate Limit / Quota (`429`)** | Classify as `AI_RATE_LIMIT` with `retryable: true`, retry with backoff then cascade | **PASS** |
| **Empty / Malformed JSON Response** | Extract valid JSON from fences/substrings; reject invalid/empty with `AI_INVALID_JSON` / `AI_EMPTY_RESPONSE` | **PASS** |
| **All AI Providers Unavailable** | Interview creation gracefully falls back to `questionBank.js` (`questionSource: "fallback_bank"`) | **PASS** (`Journey 8` + `wave_upgrade.test.js`) |
| **Prompt Injection & Null Bytes** | Strip `\u0000`, escape `<system>`/`<instructions>`/`<prompt>`/`<resume>`, cap length while keeping Unicode | **PASS** |

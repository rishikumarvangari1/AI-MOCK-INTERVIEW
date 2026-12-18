# 07 — AI Provider Audit (`AI-MOCK-INTERVIEW`)

## Configured Providers & Cascade Architecture
- **Orchestrator:** `server/src/services/ai/ai-provider.service.js` (`askAI`, `askAIJson`, `extractJson`, `withRetry`, `getProviderOrder`, `getProviderStatus`, `testProvider`).
- **Default Cascade Order:** `gemini` -> `groq` -> `openrouter` (configurable via `AI_PROVIDER_PRIMARY` or per-call `preferredProvider`).
- **Timeouts & Retries:** `DEFAULT_TIMEOUT_MS = 60_000`, `DEFAULT_MAX_RETRIES = 2` with exponential backoff (`baseDelayMs * 2^attempt`). Retries only when `retryable` is `true` (`408`, `429`, `5xx`, `AI_TIMEOUT`, `AI_EMPTY_RESPONSE`); non-retryable auth/validation errors (`401`, `403`, `400`, `AI_NOT_CONFIGURED`) fail immediately without retrying that provider and cascade to the next configured provider.

## Provider-by-Provider Audit
| Provider | File | Request Format | Repairs Applied in Prompt 7 | Live External Status |
|---|---|---|---|---|
| **Google Gemini** | `gemini.service.js` | `v1beta/models/{model}:generateContent` with `systemInstruction` & `generationConfig` | Added `responseMimeType: "application/json"` when `jsonMode=true`; fast `AI_TIMEOUT` (`504`, `retryable: true`) on `AbortError`/`TimeoutError` so it no longer loops all 4 candidate models on timeout. | **BLOCKED (Offline / No Live External API Verification)** |
| **Groq** | `groq.service.js` | `groq-sdk` `chat.completions.create` (`response_format: json_object` when `jsonMode=true`) | Preserved `AI_EMPTY_RESPONSE` (`502`) error code instead of overwriting it in the outer `catch` block. | **BLOCKED (Offline / No Live External API Verification)** |
| **OpenRouter** | `openrouter.service.js` | `https://openrouter.ai/api/v1/chat/completions` with `HTTP-Referer`, `X-Title`, `response_format` | Added fast `AI_TIMEOUT` (`504`, `retryable: true`) on `AbortError`/`TimeoutError` to avoid looping all 4 candidate models on timeout. | **BLOCKED (Offline / No Live External API Verification)** |

# 02 — AI Integration Report (`AI-MOCK-INTERVIEW`)

- **Providers:** Primary `gemini` (`gemini.service.js`) → fallback `groq` (`groq.service.js`) → fallback `openrouter` (`openrouter.service.js`) → deterministic offline fallback (`interviewEvaluationEngine.js`, `questionBank.js`).
- **Verified Behaviors:**
  - `sanitizePromptInput` neutralizes embedded prompt tags.
  - `extractJson` parses fenced, wrapped, and array JSON and throws `AIError` (`AI_EMPTY_RESPONSE` / `AI_INVALID_JSON`) on empty or invalid responses.
  - `askAI` retries transient errors (`408`/`429`/`5xx`).
  - **Tests:** `tests/phase1.test.js` (`16/16`), `npm run eval` (`30/30`), `e2e_journeys.test.js` Journey 8 (simulated provider outage cleanly falls back to `fallback_bank`), `prompt2_advanced_features.test.js`.
  - **External Note:** Live external Gemini/Groq/OpenRouter quota calls require valid live keys in `server/.env` / Render.

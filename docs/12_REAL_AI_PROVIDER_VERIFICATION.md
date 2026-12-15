# 12 — Real AI Provider Verification (`Gemini`, `Groq`, `OpenRouter`)

## 1. Environment Variable Names Checked (`server/.env`)
- `GEMINI_API_KEY`: `SET`
- `GROQ_API_KEY`: `SET`
- `OPENROUTER_API_KEY`: `SET`
*(Values never printed or exposed.)*

## 2. Live Provider Connectivity (`testProvider`)
| Provider | Result | Observed Output | Notes |
|---|---|---|---|
| **Google Gemini** | **PASS** | `{"ok":true,"code":null,"error":null,"reply":"PONG"}` | Authenticated & responded via `gemini.service.js` |
| **Groq** | **PASS** | `{"ok":true,"code":null,"error":null,"reply":"PONG"}` | Authenticated & responded via `groq.service.js` |
| **OpenRouter** | **PASS** | `{"ok":true,"code":null,"error":null,"reply":"PONG"}` | Gracefully fell back past empty free models (`liquid/lfm-3-1.7b:free`, `nvidia/nemotron-3.5-lightning:free`) to working model |

## 3. Real Live Interview Question Generation & Evaluation
- **Question Generation (`askAIJson`):** `REAL_AI_Q {"hasQuestion":true,"conceptsCount":4}` — Live structured JSON response parsed cleanly.
- **Answer Evaluation (`evaluateInterviewAnswer`):** Tested live with `"What is a closure in JavaScript?"` -> `REAL_AI_EVAL {"finalScore":94,"verdict":"correct","classification":"Excellent","didWell":true,"improve":true}`.
- **Usage Restraint:** Executed only minimal single-prompt probes (`maxTokens: 20`–`150` + 1 evaluation) to preserve quota.

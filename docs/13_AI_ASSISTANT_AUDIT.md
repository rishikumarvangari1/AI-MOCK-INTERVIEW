# 13 — AI Assistant Audit (`AI-MOCK-INTERVIEW` — Prompt 1/20)

- **Backend (`server/src/controllers/assistantController.js`, `AssistantConversation.js`, `assistantKnowledge.js`):**
  - Updated `PLATFORM_KNOWLEDGE` (`50` domains, Recruiter Simulator, Peer Challenge Arena, Coding/Interactive/SQL/Regex Labs).
  - Enforces `algorithms: ["HS256"]` on optional Bearer auth, `sanitizePromptInput` (`<= 2000` chars), and active-interview anti-cheat guardrail.
  - Persistent multi-turn `AssistantConversation` per authenticated user; deterministic fallback (`resolveAssistantAnswer`) on AI failure.
- **Provider Integrations (`gemini.service.js`, `groq.service.js`, `openrouter.service.js`):**
  - All 3 providers verified live in Prompt 12 (`PONG` 3/3, `REAL_AI_Q`, `REAL_AI_EVAL=94`).
- **Prompt 12 Target:** Expand assistant prompt routing & test explicit code-debugging/line-by-line/lesson-recommendation intents cleanly.

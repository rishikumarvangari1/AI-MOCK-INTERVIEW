# 07 — Interview Question Quality Report

## Domain, Role & Difficulty Alignment
- **Domain Catalog (`server/src/config/domains.js`):** Canonical 50-domain catalog with 3 difficulty levels (`beginner`, `intermediate`, `advanced`) verified via `npm run verify:domains` (`50 domains × 3 levels verified`).
- **Question Generation (`server/src/services/interviewEvaluationEngine.js`):**
  - Uses `sanitizePromptInput()` to neutralize prompt-injection delimiters (`<system>`, `<instructions>`, `<prompt>`, `<resume>`) and NUL bytes.
  - Supports `technical`, `hr`, `behavioral`, `mixed`, and `coding` interview modes, optional job description snippet, and optional resume tailoring.
  - Up to `20` questions (`min: 1, max: 20`), with `/api/interviews/preview` hiding `referenceAnswer` before completion.
  - Deduplication against prior session questions and graceful fallback to `server/src/config/questionBank.js` (`questionSource: "fallback_bank"`) when all AI providers fail.
- **Test Evidence:** `phase1.test.js`, `phase4.test.js`, `e2e_journeys.test.js` (Journey 8), `master_v2_features.test.js`, `verify:domains`.

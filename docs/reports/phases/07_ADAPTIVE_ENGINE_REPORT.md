# 07 — Adaptive Interview Engine Report

## Deterministic Difficulty State Machine (`computeNextAdaptiveDifficulty`)
- **Levels:** `beginner` -> `intermediate` -> `advanced` (persisted in `Interview.currentDifficulty`).
- **Transition Rules:**
  - **Step Down (`idx - 1`):** Triggered when `words.length < 10` OR uncertain phrases match (`/\b(i don'?t know|no idea|not sure|skip|cannot answer)\b/i`).
  - **Step Up (`idx + 1`):** Triggered when `expectedConcepts` has `>= 1` matched concept AND `words.length >= 15`, OR when a thorough explanation has `words.length >= 30`.
  - **Hold (`idx`):** Mid-length answers (`10–29` words) without matched expected concepts hold the current difficulty level.
- **Verification:** Covered in both `prompt2_advanced_features.test.js` and `prompt7_ai_quality.test.js` (weak -> `beginner`, average -> `intermediate`, strong -> `advanced`).

# 07 — Answer Evaluation Report

## Scoring Model (`interviewEvaluationEngine.js`)
- **Weighted Formula (`WEIGHTS`):**
  - `semanticRelevance`: **50%**
  - `technicalCorrectness`: **20%**
  - `completeness`: **15%**
  - `clarity`: **10%**
  - `practicalApplication`: **5%**
- **Verdict & Classification Thresholds (`verdictForScore100`, `performanceBandFor`):**
  - **Empty / whitespace answer:** Strictly `finalScore = 0`, `scoreOutOf10 = 0`, `verdict = "incorrect"`, `classification = "Poor"`.
  - **`< 40`:** `verdict = "incorrect"`
  - **`40 – 69`:** `verdict = "partial"`
  - **`>= 70`:** `verdict = "correct"`
  - Overall readiness threshold defaults to `70%` (`ABOVE_AVERAGE_THRESHOLD`) with a critical-gap guard (`hasCriticalGap` when `>= 40%` of questions score `< 30`).
- **Edge Cases Verified (`prompt7_ai_quality.test.js`, `live_interview_upgrade.test.js`):**
  - Empty, incorrect, partial, and strong answers produce strictly distinct scores and verdicts (`incorrect` / `partial` / `correct`).
  - Long answers are bounded safely via `sanitizePromptInput(answer, 4000)`.
  - Non-English / Unicode characters (verified with Telugu + ASCII technical terms) are preserved without stripping or crashing.

# 21 — Example Completeness Report

- **Scope:** All **126** programming lessons + **350** domain modules = **476** learning units.
- **5 Distinct Example Tiers Per Unit (`476 × 5 = 2,380` structured examples):**
  1. `basic` — Core syntax / foundational walkthrough with expected output/outcome.
  2. `intermediate` — Applied exercise solution / multi-tool integration.
  3. `advanced` — Modular, scalable, or trade-off-optimized pattern.
  4. `real-world` — Production service / team delivery application.
  5. `edge-case` — Empty, null, boundary, or production failure-mode guard.
- **Verification:** `server/tests/prompt10_assessments.test.js` asserts all 5 distinct example tiers (`["basic", "intermediate", "advanced", "real-world", "edge-case"]`) across all `476` units (`PASS`).

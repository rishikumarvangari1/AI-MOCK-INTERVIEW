# 13 — Feature Gap Analysis (Prompt 1/20 Baseline)

## Observed Codebase Metrics
- **Explicit TypeScript `any` (`: any` / `as any`) in `client/`:** **`0`**
- **`TODO` / `FIXME` occurrences in `server/src` + `client/`:** **`19`** (queued for cleanup in Prompt 16)
- **Stray `.bak` files in `server/src/services/`:** **`2`** (`emailService.js.20261213_182518.bak`, `emailService.js.email-fix-20261213_182906.bak` — queued for safe cleanup in Prompt 16)

## Gaps & Enhancement Targets Identified for Prompts 2–20
1. **Adaptive Engine (Prompt 2):** Expand beyond 3 tiers (`beginner`, `intermediate`, `advanced`) if `expert` tier & multi-format question types (MCQ, debugging, scenario) are desired.
2. **Placement Readiness (Prompt 3):** Surface explicit aptitude/logical-reasoning component breakdown alongside interview (`50%`), resume (`30%`), and profile (`20%`).
3. **AI Recruiter Simulator (Prompt 4):** Upgrade multi-turn follow-up generation to dynamically probe previous candidate answers when live AI is active.
4. **Learning Curriculum & Labs (Prompts 8–11):** Map structured non-programming domain learning tracks (all `50` domains) beyond the `18` programming languages (`54` lessons) and add multiple distinct examples per concept where only 1 code example exists.
5. **External Blockers (Prompt 19):** Live SMTP inbox send (`PARTIAL`) and authorized Render/Vercel production deployment verification (`BLOCKED`).

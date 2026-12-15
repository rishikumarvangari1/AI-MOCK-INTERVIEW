# 02 — Regression Test Report (`AI-MOCK-INTERVIEW`)

| Check | Scope | Result |
| :--- | :--- | :---: |
| `cd server; npm test` | All `19` backend unit, integration, security & `MongoMemoryServer` E2E suites | **131 / 131 PASS** (`0` failed, `0` skipped) |
| `cd server; npm run verify:domains` | `50` domains × `3` levels | **PASS** (`50 × 3`) |
| `cd server; npm run eval` | Golden & red-team AI evals | **30 / 30 PASS** |
| `cd client; npx tsc --noEmit` | Full TypeScript type-check | **0 errors** |
| `cd client; npm run lint` | ESLint (`eslint-config-next`) | **0 errors** |
| `cd client; npm run build -- --webpack` | Production Next.js build | **61 / 61 routes PASS** |

*(No code was pushed to GitHub or deployed to Render.)*

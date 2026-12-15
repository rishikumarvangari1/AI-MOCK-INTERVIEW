# 10 — External Integration Evidence Matrix

| Service / Layer | Mocked Tests | Local Integration Tests | Real External-Service Tests | Production Tests |
|---|---|---|---|---|
| **MongoDB** | N/A | **PASS** (`MongoMemoryServer` `23` suites + earlier Docker `mongo:7` E2E) | **NOT RUN** (Atlas untouched) | **NOT RUN** (excluded) |
| **Google Gemini** | **PASS** (`prompt7_ai_quality.test.js` `fetch` mocks) | **PASS** (`fallback_bank` recovery) | **BLOCKED** (offline / no live API call) | **NOT RUN** |
| **Groq** | **PASS** (`setProviderOverride` + unit mocks) | **PASS** (`fallback_bank` recovery) | **BLOCKED** (offline / no live API call) | **NOT RUN** |
| **OpenRouter** | **PASS** (`prompt7_ai_quality.test.js` `fetch` mocks) | **PASS** (`fallback_bank` recovery) | **BLOCKED** (offline / no live API call) | **NOT RUN** |
| **SMTP Email** | **PASS** (token/OTP generation & lockout tests) | **PASS** (`wave_upgrade.test.js`, `prompt3_security_adversarial.test.js`) | **BLOCKED** (live Gmail inbox receipt unverified) | **NOT RUN** |
| **File Upload & Storage** | N/A | **PASS** (`phase3.test.js` memory upload + PDF/TXT parsing) | N/A (in-memory `multer`) | **NOT RUN** |
| **Browser Workflows** | N/A | **PARTIAL** (`next build` `61/61`; earlier `next start` `14/14` `HTTP 200`; no Playwright) | **NOT RUN** | **NOT RUN** |

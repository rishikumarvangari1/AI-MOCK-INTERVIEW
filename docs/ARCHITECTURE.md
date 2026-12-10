# System Architecture — AI-MOCK-INTERVIEW

```mermaid
flowchart LR
  User["User Browser (Next.js 16)"] -->|HTTPS + HttpOnly Cookie| Vercel["Vercel Frontend (client/)"]
  Vercel -->|REST /api/* + CORS| Render["Render Express 5 API (server/)"]
  Render -->|Mongoose| Atlas["MongoDB Atlas"]
  Render -->|Failover| AI["Gemini -> Groq -> OpenRouter"]
  Render -->|STARTTLS 587| SMTP["Gmail SMTP"]
```

## Core Flows
- **Registration & Auth:** `client/lib/api.ts` sends `POST /api/auth/register` (`credentials: "include"`), Express hashes password with `bcryptjs`, issues JWT in an `HttpOnly` cookie, and logs an append-only `Activity` record.
- **Resume Analysis:** Validates PDF/DOCX/TXT magic bytes + 5MB limit, computes deterministic TF-IDF + cosine similarity + synonym coverage, and optionally adds labeled AI suggestions.
- **Practice & Learning Lab:** 50 domains × 3 levels + 18-language catalog with browser-sandboxed JS execution and Explain-Only safe mode (no untrusted code runs on the Express server).

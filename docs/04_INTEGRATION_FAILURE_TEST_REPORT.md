# 04 — Integration Failure Test Report

1. **AI Provider Outage:** Verified in `e2e_journeys.test.js` (Journey 8) and live Express + Mongo 7 with empty keys → cleanly returns `questionSource: "fallback_bank"`.
2. **Malformed / Empty AI Output:** Verified in `phase1.test.js` (`AI_EMPTY_RESPONSE` / `AI_INVALID_JSON`).
3. **SMTP Failure & Port Fallback:** Verified in `email_service.test.js` (`6/6`, rejects without fake `200`, `587 ↔ 465` fallback).
4. **Frontend Timeout / Network Error / `401` Recovery:** Verified in `client/lib/api.ts` (`408 REQUEST_TIMEOUT`, `0 NETWORK_ERROR`, `auth:unauthorized` event) + `client/app/dashboard/error.tsx`.
5. **Database Unreachable in Dev:** Verified fallback behavior in `server/src/config/db.js` (`mongodb_primary_unreachable`).

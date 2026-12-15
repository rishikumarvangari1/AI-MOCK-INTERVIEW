# 09 — Remaining Security Risks & Testing Boundaries

1. **Stateless Bearer JWT Revocation on Logout (`Medium`):** `POST /api/auth/logout` clears the `HttpOnly` `auth_token` cookie, whereas an extracted Bearer token remains valid until its `7d` expiry unless a server-side token denylist/session store and refresh-token rotation are introduced.
2. **No Signup Email Verification or Login MFA (`Low`):** New accounts activate immediately on registration without verifying inbox ownership or requiring 2FA.
3. **Offline Dependency Scan (`BLOCKED` in sandbox):** Fresh `npm audit` in Prompt 9 could not reach `registry.npmjs.org` (`ENOTFOUND`) from the offline sandbox.
4. **Manual Penetration Testing & Live Production Probe (`NOT RUN`):** External DAST/penetration testing against live Render/Vercel/Atlas endpoints was not executed per non-destructive workspace rules.

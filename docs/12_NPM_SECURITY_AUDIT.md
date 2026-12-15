# 12 — Networked NPM Dependency Security Audit

Executed with outbound network access to `registry.npmjs.org`:

## Initial Networked Audit
- **`server/` (`npm audit --omit=dev`):** **`found 0 vulnerabilities`**
- **`client/` (`npm audit --omit=dev`):** **`found 0 vulnerabilities`**
- **Root (`npm audit --omit=dev`):** **`2 moderate severity vulnerabilities`** (`mongodb >=6.7.0 <7.9.0` via `mongoose`, advisory `GHSA-c5cf-gf4q-92vj` — fix available via `npm audit fix`).

## Remediation & Final Re-Audit
- Ran safe non-breaking **`npm audit fix`** in the repository root (without `--force`).
- Re-ran `npm audit --omit=dev` in root: **`found 0 vulnerabilities`**.
- **Final Vulnerability Counts Across All 3 Directories (`root`, `server/`, `client/`):**
  - **Critical:** `0`
  - **High:** `0`
  - **Moderate:** `0`
  - **Low:** `0`
  - **Status:** **`PASS`** (full backend `147/147` tests and `client` `61/61` build re-verified after `npm audit fix`).

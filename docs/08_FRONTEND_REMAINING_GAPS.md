# 08 — Frontend Remaining Gaps & Honest Tooling Limits

1. **Automated Real Browser Testing (`NOT RUN`):** Playwright is not installed in `client/package.json` and Chrome DevTools automated click-through across all 61 routes was not executed in this environment.
2. **Pixel-Level Responsive & Lighthouse Audits (`NOT RUN`):** Manual/automated screenshot verification at `320px`–`1920px` and Lighthouse Core Web Vitals / axe-core contrast scans require a live headless browser session.
3. **Production Deployment (`EXCLUDED`):** Per project rules, changes remain local and have not been pushed to GitHub or deployed to Vercel.

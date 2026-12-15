# 12 — Playwright Setup Report

- **Package Added:** `playwright-core` installed in `client/package.json` (`devDependencies`), keeping production dependencies untouched (`0` vulnerabilities).
- **Browser Engine:** Local Windows **Google Chrome** (`C:\Program Files\Google\Chrome\Application\chrome.exe`, headless mode).
- **Test Harness (`client/tests/e2e_browser.mjs`):**
  - Spawns isolated `MongoMemoryServer` (cached `8.2.6` binary) + Express backend (`localhost:5000`) and `next start -p 3055` (`127.0.0.1:3055`).
  - Runs real HTTP requests between browser, Next.js UI, Express API, and MongoDB (no mocked API responses).
- **NPM Script Added (`client/package.json`):** `"test:e2e": "node tests/e2e_browser.mjs"`.

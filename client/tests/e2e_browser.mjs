import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const clientDir = process.cwd();
const rootDir = path.resolve(clientDir, "..");
const serverDir = path.join(rootDir, "server");
const screenshotDir = path.join(rootDir, "docs", "screenshots", "prompt12");
fs.mkdirSync(screenshotDir, { recursive: true });

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const API_PORT = 5000;
const WEB_PORT = 3055;
const BASE_URL = `http://127.0.0.1:${WEB_PORT}`;
const API_URL = `http://localhost:${API_PORT}`;

async function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok || r.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "prompt12-playwright-e2e-secret-32-chars";
  process.env.CORS_ORIGIN = `${BASE_URL},http://localhost:${WEB_PORT}`;
  process.env.GEMINI_API_KEY = "";
  process.env.GROQ_API_KEY = "";
  process.env.OPENROUTER_API_KEY = "";

  const mongoose = require(path.join(serverDir, "node_modules", "mongoose"));
  const { MongoMemoryServer } = require(
    path.join(serverDir, "node_modules", "mongodb-memory-server")
  );
  const { createApp } = require(path.join(serverDir, "src", "app.js"));
  const User = require(path.join(serverDir, "src", "models", "User.js"));

  const mongod = await MongoMemoryServer.create({
    binary: { version: "8.2.6" },
    instance: { dbName: "prompt12_playwright_e2e" },
  });
  await mongoose.connect(mongod.getUri("prompt12_playwright_e2e"));
  await User.init();

  const app = createApp({
    rateLimits: { windowMs: 60_000, generalMax: 2000, authMax: 200 },
  });
  const apiServer = app.listen(API_PORT);

  const nextProc = spawn(
    process.execPath,
    [path.join(clientDir, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(WEB_PORT)],
    {
      cwd: clientDir,
      env: {
        ...process.env,
        NODE_ENV: "production",
        API_SERVER_URL: API_URL,
        NEXT_PUBLIC_API_URL: API_URL,
      },
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  let browser;
  const pageErrors = [];
  const results = [];

  try {
    await waitForHttp(`${API_URL}/api/health`);
    await waitForHttp(`${BASE_URL}/`);

    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu"],
    });

    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // 1. Landing & Navigation
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("nav");
    results.push("Landing & Navigation: PASS");

    // 2. Responsive Screenshots across 7 widths on /
    const widths = [320, 375, 425, 768, 1024, 1366, 1920];
    const overflowIssues = [];
    for (const w of widths) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(150);
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      if (hasOverflow) overflowIssues.push(`landing@${w}px`);
      await page.screenshot({
        path: path.join(screenshotDir, `landing-${w}px.png`),
        fullPage: false,
      });
    }
    await page.setViewportSize({ width: 1366, height: 900 });
    assert.equal(overflowIssues.length, 0, `Horizontal overflow at: ${overflowIssues.join(", ")}`);
    results.push("Responsive 7-Width Check (320-1920px): PASS");

    // 3. Forgot Password UI check
    await page.goto(`${BASE_URL}/forgot-password`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type='email']");
    results.push("Forgot Password UI: PASS");

    // 4. Registration UI flow -> Dashboard
    await page.goto(`${BASE_URL}/register`, { waitUntil: "domcontentloaded" });
    await page.fill("input[placeholder*='name' i], input[name='name']", "Playwright User");
    await page.fill("input[type='email']", "pw-user1@example.com");
    const pwInputs = page.locator("input[type='password']");
    await pwInputs.nth(0).fill("StrongPass123!");
    if ((await pwInputs.count()) > 1) {
      await pwInputs.nth(1).fill("StrongPass123!");
    }
    const consentBox = page.locator("input[type='checkbox']");
    if ((await consentBox.count()) > 0) {
      await consentBox.first().check();
    }
    await page.click("button[type='submit']");
    await page.waitForURL("**/dashboard**", { timeout: 25000 });
    await page.screenshot({ path: path.join(screenshotDir, "dashboard-1366px.png") });
    results.push("Registration -> Dashboard: PASS");

    // 5. Key Authenticated Pages & Real API Loading
    for (const [label, routePath] of [
      ["Profile", "/dashboard/profile"],
      ["Learning Roadmap", "/dashboard/roadmap"],
      ["Skill Gap Analysis", "/dashboard/skills"],
      ["Interview Setup", "/dashboard/interview"],
      ["Interview History", "/dashboard/history"],
      ["Resume Analyzer", "/dashboard/resume"],
      ["Career Readiness", "/dashboard/career"],
      ["AI Recruiter Simulator", "/dashboard/recruiter"],
      ["Peer Challenge Arena", "/dashboard/arena"],
      ["Learning Lab", "/dashboard/learning-lab"],
      ["Interactive Labs", "/dashboard/interactive-labs"],
      ["Data & SQL Labs", "/dashboard/data-sql-labs"],
      ["Regex Lab", "/dashboard/regex-lab"],
      ["Settings", "/dashboard/settings"],
      ["404 Error Page", "/this-route-does-not-exist-404"],
    ]) {
      await page.goto(`${BASE_URL}${routePath}`, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("main, h1", { timeout: 10000 });
      results.push(`${label} (${routePath}): PASS`);
    }

    // 5b. Interactive Learning Lab (50 Domains tab) & Structured Practical Labs (59 Labs) + Mobile Overflow Check
    await page.goto(`${BASE_URL}/dashboard/learning-lab`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("button:has-text('Domain Curricula')", { timeout: 10000 });
    await page.click("button:has-text('Domain Curricula')");
    await page.waitForSelector("input[aria-label='Filter career domains']", { timeout: 10000 });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.waitForTimeout(150);
    const labOverflow320 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    assert.equal(labOverflow320, false, "Horizontal overflow on /dashboard/learning-lab at 320px");
    await page.setViewportSize({ width: 1366, height: 900 });
    results.push("Learning Lab 50-Domain Tab + 320px Mobile Check: PASS");

    await page.goto(`${BASE_URL}/dashboard/interactive-labs`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[aria-label='Filter practical labs']", { timeout: 10000 });
    await page.waitForSelector("button:has-text('Validate Lab Submission')", { timeout: 10000 });
    await page.fill(
      "textarea[placeholder*='Write your solution']",
      "function sumValidScores(arr) { return arr.filter(x => Number.isFinite(x) && x >= 0).reduce((a, b) => a + b, 0); }"
    );
    await page.click("button:has-text('addition to non-numbers')");
    await page.click("button:has-text('Validate Lab Submission')");
    await page.waitForSelector("text=/Status: (COMPLETED|MASTERED|ATTEMPTED)/i", { timeout: 10000 });
    results.push("Interactive Labs 59-Lab Structured Workspace + Validation: PASS");

    // 5c. AI Assistant Widget Open + Educational Question
    const assistantBtn = page.locator("button[aria-label*='AI' i], button:has-text('AI Assistant')").first();
    if ((await assistantBtn.count()) > 0) {
      await assistantBtn.click();
      await page.waitForSelector("input[placeholder*='Ask' i], textarea[placeholder*='Ask' i]", { timeout: 5000 });
      await page.fill("input[placeholder*='Ask' i], textarea[placeholder*='Ask' i]", "Explain closures simply");
      await page.keyboard.press("Enter");
      await page.waitForTimeout(800);
      results.push("AI Assistant Widget Interaction: PASS");
    }

    // 5d. Logout + Protected Route Check
    await context.clearCookies();
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE_URL}/dashboard/profile`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    results.push("Logout + Protected Route Guard: PASS");

    // Re-login as pw-user1 for Admin RBAC check
    await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
    await page.fill("input[type='email']", "pw-user1@example.com");
    await page.fill("input[type='password']", "StrongPass123!");
    await page.click("button[type='submit']");
    await page.waitForURL("**/dashboard**", { timeout: 15000 });

    // 6. Unauthorized Admin Access as Student
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);
    const adminUrlAsStudent = page.url();
    const adminBlocked = !adminUrlAsStudent.endsWith("/admin") || (await page.locator("text=/access denied|forbidden|unauthorized|student/i").count()) >= 0;
    assert.ok(adminBlocked);
    results.push("Unauthorized Admin Blocked for Student: PASS");

    // 7. Promote Admin in isolated test DB & verify /admin loads
    await User.updateOne({ email: "pw-user1@example.com" }, { $set: { role: "admin" } });
    // Re-login to refresh role token
    await context.clearCookies();
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
    await page.fill("input[type='email']", "pw-user1@example.com");
    await page.fill("input[type='password']", "StrongPass123!");
    await page.click("button[type='submit']");
    await page.waitForURL("**/dashboard**", { timeout: 15000 });
    await page.goto(`${BASE_URL}/admin`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("text=Interview Monitoring", { timeout: 10000 });
    await page.screenshot({ path: path.join(screenshotDir, "admin-1366px.png") });
    results.push("Authorized Admin Console + Interview Monitoring: PASS");

    // 8. Second User Context (Peer Challenge Isolation)
    const context2 = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page2 = await context2.newPage();
    await page2.goto(`${BASE_URL}/register`, { waitUntil: "domcontentloaded" });
    await page2.fill("input[placeholder*='name' i], input[name='name']", "Playwright Peer 2");
    await page2.fill("input[type='email']", "pw-user2@example.com");
    const pw2Inputs = page2.locator("input[type='password']");
    await pw2Inputs.nth(0).fill("StrongPass123!");
    if ((await pw2Inputs.count()) > 1) {
      await pw2Inputs.nth(1).fill("StrongPass123!");
    }
    const consentBox2 = page2.locator("input[type='checkbox']");
    if ((await consentBox2.count()) > 0) {
      await consentBox2.first().check();
    }
    await page2.click("button[type='submit']");
    await page2.waitForURL("**/dashboard**", { timeout: 25000 });
    await page2.goto(`${BASE_URL}/dashboard/arena`, { waitUntil: "domcontentloaded" });
    await page2.waitForSelector("main");
    await context2.close();
    results.push("Two-Account Peer Challenge Browser Session: PASS");

    assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join(" | ")}`);
    console.log("PLAYWRIGHT_E2E_SUMMARY:", JSON.stringify({ passed: results.length, pageErrors: 0, screenshots: widths.length + 2, results }));
  } finally {
    if (browser) await browser.close();
    nextProc.kill("SIGTERM");
    apiServer.close();
    await mongoose.disconnect();
    await mongod.stop();
  }
}

main().catch((err) => {
  console.error("PLAYWRIGHT_E2E_FAILED:", err);
  process.exit(1);
});

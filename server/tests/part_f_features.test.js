const test = require("node:test");
const assert = require("node:assert/strict");
const {
  simulateAtsParse,
  validateTailoredSuggestion,
  buildTailoringWorkshop,
  explainRegexTokens,
} = require("../src/services/partFService");

test("F78: ATS simulator flags low-text image-based PDFs and never emits fake ATS % score", () => {
  const res = simulateAtsParse("Short text");
  assert.ok(res.honestyNotice.includes("Real ATS products differ"));
  assert.equal("atsScore" in res, false);
  assert.ok(res.findings.some((f) => f.id === "low-text" && f.severity === "high"));
});

test("F78: ATS simulator detects two-column spacing and table pipes", () => {
  const twoCol = [
    "Summary               Skills",
    "Built web apps        React, Node.js",
    "Managed APIs          PostgreSQL, Docker",
    "2023 - 2025           jane@example.com",
    "Experience",
    "Education",
  ].join("\n");
  const resCol = simulateAtsParse(twoCol);
  assert.ok(resCol.findings.some((f) => f.id === "multi-column-hint"));
  assert.equal(resCol.detected.email, "jane@example.com");

  const tableText = "Role | Company | Years\nEngineer | Acme | 2023\nExperience\nEducation\njane@example.com\n" + "x".repeat(120);
  const resTable = simulateAtsParse(tableText);
  assert.ok(resTable.findings.some((f) => f.id === "table-layout"));
});

test("F79: Anti-fabrication validator rejects invented numbers and unconfirmed skills", () => {
  const source = "Built REST APIs using Node.js and Express for internal dashboards.";
  const badNum = validateTailoredSuggestion(source, "Built REST APIs serving 50000 users using Node.js.", source, []);
  assert.equal(badNum.valid, false);
  assert.ok(badNum.reason.includes("50000"));

  const badSkill = validateTailoredSuggestion(source, "Built REST APIs using Kubernetes and Node.js.", source, []);
  assert.equal(badSkill.valid, false);
  assert.ok(badSkill.reason.toLowerCase().includes("kubernetes"));

  const okConfirmed = validateTailoredSuggestion(
    source,
    "Built REST APIs using Node.js and TypeScript for internal dashboards.",
    source,
    ["TypeScript"]
  );
  assert.equal(okConfirmed.valid, true);
});

test("F79: buildTailoringWorkshop returns grounded suggestions and keyword overlap", () => {
  const resume = "Summary\n- Built REST APIs with Node.js and PostgreSQL for order tracking.\n- Wrote React components for admin tools.";
  const jd = "Looking for a backend developer with Node.js, PostgreSQL, and Docker experience.";
  const out = buildTailoringWorkshop(resume, jd, ["Docker"]);
  assert.ok(out.matchingKeywords.includes("node.js"));
  assert.ok(out.missingKeywords.includes("docker"));
  assert.ok(out.suggestions.length >= 2);
  assert.ok(out.suggestions.every((s) => s.validationPassed === true));
});

test("F88: explainRegexTokens explains common regex constructs", () => {
  const tokens = explainRegexTokens("^\\d{2,4}-[a-z]+$");
  assert.ok(tokens.some((t) => t.token === "^"));
  assert.ok(tokens.some((t) => t.token === "\\d"));
  assert.ok(tokens.some((t) => t.token === "{2,4}"));
  assert.ok(tokens.some((t) => t.token === "[a-z]"));
  assert.ok(tokens.some((t) => t.token === "$"));
});

const {
  chunkText,
  askKnowledgeBase,
  generatePortfolioHtml,
  generateLatexResume,
  isSafeExternalHttpsUrl,
  signWebhookPayload,
  generateIcsFeed,
  runContentQualityChecks,
} = require("../src/services/partFAdvancedService");

test("F76: Knowledge Base returns citations and safe empty fallback", () => {
  const chunks = chunkText("PostgreSQL B-tree indexes speed up WHERE and JOIN queries significantly.", "n1", "SQL Notes");
  const ans = askKnowledgeBase("How do PostgreSQL indexes help queries?", chunks);
  assert.ok(ans.citations.length >= 1);
  assert.ok(ans.answer.includes("[1]"));

  const miss = askKnowledgeBase("quantum teleportation recipe", chunks);
  assert.ok(miss.answer.includes("could not find"));
});

test("F80 & F81: Portfolio HTML escapes XSS and LaTeX escapes special characters", () => {
  const html = generatePortfolioHtml({ name: "<script>alert(1)</script>", headline: "Dev" });
  assert.equal(html.includes("<script>"), false);
  assert.ok(html.includes("&lt;script&gt;"));

  const tex = generateLatexResume({ name: "Jane & Bob", summary: "100% #1 $dev_ops" });
  assert.ok(tex.includes("\\&"));
  assert.ok(tex.includes("\\%"));
  assert.ok(tex.includes("\\#"));
  assert.ok(tex.includes("\\$"));
  assert.ok(tex.includes("\\_"));
});

test("F98 & F99 & F104: SSRF blocks private IPs, ICS validates, quality pipeline flags risks", () => {
  assert.equal(isSafeExternalHttpsUrl("http://example.com").ok, false);
  assert.equal(isSafeExternalHttpsUrl("https://127.0.0.1/hook").ok, false);
  assert.equal(isSafeExternalHttpsUrl("https://169.254.169.254/latest").ok, false);
  assert.equal(isSafeExternalHttpsUrl("https://hooks.example.com/notify").ok, true);
  assert.ok(signWebhookPayload("secret", { ok: true }).length === 64);

  const ics = generateIcsFeed([{ id: "1", title: "Mock Interview" }]);
  assert.ok(ics.includes("BEGIN:VCALENDAR"));
  assert.ok(ics.includes("END:VCALENDAR"));

  const q = runContentQualityChecks({ question: "This always works 100% in v1.2.3" });
  assert.ok(q.flags.includes("absolutist-claim"));
  assert.ok(q.flags.includes("version-claim-verify"));
  assert.equal(q.verdict, "revise");
});

const { generateDocxResumeBuffer } = require("../src/services/partFAdvancedService");

test("F81: generateDocxResumeBuffer returns a valid DOCX/ZIP buffer", async () => {
  const buf = await generateDocxResumeBuffer({
    name: "Jane Doe",
    email: "jane@example.com",
    summary: "Full-stack engineer.",
    skills: ["TypeScript", "SQL"],
    bullets: ["Built reliable APIs."],
  });
  assert.ok(Buffer.isBuffer(buf));
  assert.ok(buf.length > 500);
  // DOCX is a ZIP archive starting with 'PK'
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);
});

const {
  hybridSearchCatalog,
  getOrSetPublicCache,
} = require("../src/services/partFAdvancedService");

test("F77 & F103: Hybrid search handles typos and template-versioned cache invalidates on version bump", () => {
  const results = hybridSearchCatalog("posgresql joins", [
    { id: "sql", title: "PostgreSQL Joins Lesson", summary: "Learn INNER and LEFT JOIN." },
    { id: "react", title: "React Hooks", summary: "useState and useEffect." },
  ]);
  assert.ok(results.length >= 1);
  assert.equal(results[0].id, "sql");

  const first = getOrSetPublicCache("v1", "explain closures", () => "v1-answer");
  assert.equal(first.hit, false);
  const second = getOrSetPublicCache("v1", "explain closures", () => "new");
  assert.equal(second.hit, true);
  assert.equal(second.value, "v1-answer");

  const bumped = getOrSetPublicCache("v2", "explain closures", () => "v2-answer");
  assert.equal(bumped.hit, false);
  assert.equal(bumped.value, "v2-answer");
});

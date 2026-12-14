const crypto = require("crypto");
const net = require("net");
const { computeTfIdfCosine } = require("./resumeScoringService");

// F76: Personal Knowledge Base (RAG over user's own chunks)
function chunkText(text = "", sourceId = "note", title = "Note", chunkSize = 400, overlap = 50) {
  const clean = String(text || "").trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const chunks = [];
  let idx = 0;
  let step = Math.max(50, chunkSize - overlap);
  for (let i = 0; i < words.length; i += step) {
    const slice = words.slice(i, i + chunkSize).join(" ");
    if (slice) {
      chunks.push({
        sourceId: String(sourceId),
        title: String(title || "Note"),
        chunkIndex: idx++,
        text: slice,
      });
    }
    if (i + chunkSize >= words.length) break;
  }
  return chunks;
}

function askKnowledgeBase(query = "", chunks = [], topK = 5) {
  const q = String(query || "").trim();
  if (!q || !Array.isArray(chunks) || chunks.length === 0) {
    return {
      answer: "I could not find that in your notes. Index some notes or lessons first.",
      citations: [],
    };
  }

  const scored = chunks
    .slice(0, 2000)
    .map((c) => ({
      ...c,
      score: computeTfIdfCosine(q, c.text || ""),
    }))
    .filter((c) => c.score > 0.05)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  if (scored.length === 0) {
    return {
      answer: "I could not find that in your notes.",
      citations: [],
    };
  }

  const snippets = scored.map((c, idx) => `[${idx + 1}] (${c.title}): ${c.text.slice(0, 220)}`);
  return {
    answer: `Based on your saved notes:\n${snippets.join("\n")}`,
    citations: scored.map((c, idx) => ({
      ref: idx + 1,
      sourceId: c.sourceId,
      title: c.title,
      score: Number(c.score.toFixed(3)),
    })),
  };
}

// F80: Portfolio Website Generator (XSS-safe static HTML)
function escapeHtml(str = "") {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generatePortfolioHtml({ name = "Developer", headline = "", email = "", skills = [], projects = [], theme = "light" }) {
  const safeName = escapeHtml(name);
  const safeHeadline = escapeHtml(headline);
  const safeEmail = escapeHtml(email).replace(/[^a-zA-Z0-9@._+-]/g, "");
  const isDark = theme === "dark";

  const skillItems = (skills || [])
    .slice(0, 20)
    .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
    .join("");
  const projectCards = (projects || [])
    .slice(0, 10)
    .map(
      (p) =>
        `<article class="card"><h3>${escapeHtml(p.title || "Project")}</h3><p>${escapeHtml(p.description || "")}</p></article>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeName} — Portfolio</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 2rem; background: ${isDark ? "#0f172a" : "#f8fafc"}; color: ${isDark ? "#f1f5f9" : "#0f172a"}; line-height: 1.6; }
  main { max-width: 820px; margin: 0 auto; }
  .tag { display: inline-block; padding: 0.25rem 0.6rem; margin: 0.2rem; border-radius: 999px; background: ${isDark ? "#1e293b" : "#e2e8f0"}; font-size: 0.85rem; }
  .card { border: 1px solid ${isDark ? "#334155" : "#cbd5e1"}; border-radius: 0.75rem; padding: 1rem; margin-bottom: 1rem; }
</style>
</head>
<body>
<main>
  <header>
    <h1>${safeName}</h1>
    <p>${safeHeadline}</p>
    ${safeEmail ? `<p><a href="mailto:${safeEmail}">${safeEmail}</a></p>` : ""}
  </header>
  <section aria-label="Skills"><h2>Skills</h2><div>${skillItems || "<p>No skills listed.</p>"}</div></section>
  <section aria-label="Projects"><h2>Projects</h2>${projectCards || "<p>No projects listed.</p>"}</section>
</main>
</body>
</html>`;
}

// F81: LaTeX Resume Export with special character escaping
function escapeLatex(str = "") {
  return String(str || "")
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}");
}

function generateLatexResume({ name = "Candidate", email = "", summary = "", skills = [], bullets = [] }) {
  const safeBullets = (bullets || [])
    .slice(0, 12)
    .map((b) => `  \\item ${escapeLatex(b)}`)
    .join("\n");

  return `\\documentclass[11pt,a4paper]{article}
\\usepackage[margin=0.75in]{geometry}
\\begin{document}
\\section*{${escapeLatex(name)}}
${email ? `\\noindent ${escapeLatex(email)}\\\\` : ""}
\\subsection*{Summary}
${escapeLatex(summary || "Focused software engineer.")}
\\subsection*{Skills}
${escapeLatex((skills || []).join(", "))}
\\subsection*{Experience}
\\begin{itemize}
${safeBullets || "  \\item Built and tested production web features."}
\\end{itemize}
\\end{document}
`;
}

// F98: SSRF-safe HTTPS URL validator & HMAC signer
function isPrivateOrLocalIp(ip = "") {
  if (!ip) return true;
  if (ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80:")) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 127 || parts[0] === 10 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
  }
  return false;
}

function isSafeExternalHttpsUrl(rawUrl = "") {
  try {
    const parsed = new URL(String(rawUrl || "").trim());
    if (parsed.protocol !== "https:") return { ok: false, reason: "Only HTTPS URLs are allowed." };
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^\d+$/.test(host) ||
      isPrivateOrLocalIp(host)
    ) {
      return { ok: false, reason: "Private, loopback, or local hostnames are blocked." };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, reason: "Invalid URL." };
  }
}

function signWebhookPayload(secret = "", payload = {}) {
  return crypto.createHmac("sha256", String(secret)).update(JSON.stringify(payload)).digest("hex");
}

// F99: ICS Calendar Feed generator
function generateIcsFeed(events = []) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AI-Mock-Interview//Career Planner//EN",
  ];
  for (const ev of (events || []).slice(0, 50)) {
    const dt = new Date(ev.date || Date.now());
    const stamp = dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${String(ev.id || crypto.randomUUID())}@aimockinterview.local`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART:${stamp}`);
    lines.push(`SUMMARY:${String(ev.title || "Study Block").replace(/[\r\n]/g, " ")}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

// F104: Content Quality Pipeline (factual-risk & reading-level checks)
function runContentQualityChecks(item = {}) {
  const text = `${item.question || ""} ${item.explanation || ""}`.trim();
  const flags = [];
  if (!text || text.length < 20) flags.push("too-short");
  if (/\b(always|never|guaranteed|100%)\b/i.test(text)) flags.push("absolutist-claim");
  if (/\bv?\d+\.\d+\.\d+\b/.test(text)) flags.push("version-claim-verify");
  const qualityScore = Math.max(0, 100 - flags.length * 25);
  return {
    qualityScore,
    flags,
    verdict: flags.length >= 2 ? "revise" : "pass",
    needsHumanReview: flags.length > 0,
  };
}

module.exports = {
  chunkText,
  askKnowledgeBase,
  escapeHtml,
  generatePortfolioHtml,
  escapeLatex,
  generateLatexResume,
  isSafeExternalHttpsUrl,
  signWebhookPayload,
  generateIcsFeed,
  runContentQualityChecks,
};

const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require("docx");

async function generateDocxResumeBuffer({ name = "Candidate", email = "", summary = "", skills = [], bullets = [] }) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: String(name || "Candidate"), heading: HeadingLevel.TITLE }),
          ...(email ? [new Paragraph({ children: [new TextRun(String(email))] })] : []),
          new Paragraph({ text: "Summary", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ children: [new TextRun(String(summary || "Focused software engineer."))] }),
          new Paragraph({ text: "Skills", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ children: [new TextRun((skills || []).join(", ") || "JavaScript, SQL")] }),
          new Paragraph({ text: "Experience", heading: HeadingLevel.HEADING_1 }),
          ...((bullets && bullets.length ? bullets : ["Built and tested production web features."]).slice(0, 12).map(
            (b) => new Paragraph({ text: String(b), bullet: { level: 0 } })
          )),
        ],
      },
    ],
  });
  return Packer.toBuffer(doc);
}

module.exports.generateDocxResumeBuffer = generateDocxResumeBuffer;

// F77: Hybrid Search with Levenshtein Edit-Distance Typo Tolerance
function levenshtein(a = "", b = "") {
  const s = String(a).toLowerCase();
  const t = String(b).toLowerCase();
  const dp = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
  for (let i = 0; i <= s.length; i++) dp[i][0] = i;
  for (let j = 0; j <= t.length; j++) dp[0][j] = j;
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[s.length][t.length];
}

function hybridSearchCatalog(query = "", items = []) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  const qTokens = q.split(/\s+/).filter(Boolean);
  return items
    .map((item) => {
      const title = String(item.title || "");
      const summary = String(item.summary || "");
      const combined = `${title} ${summary}`.toLowerCase();
      const sim = computeTfIdfCosine(q, combined);
      const exactHit = combined.includes(q) ? 0.5 : 0;
      const titleWords = title.toLowerCase().split(/\s+/);
      const typoBonus = qTokens.some((qt) => titleWords.some((tw) => levenshtein(qt, tw) <= 1)) ? 0.35 : 0;
      return { ...item, score: Number((sim + exactHit + typoBonus).toFixed(3)) };
    })
    .filter((item) => item.score > 0.1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

// F103: Template-Versioned Deterministic Response Cache (non-personal prompts only)
const publicResponseCache = new Map();
function buildCacheKey(templateVersion = "v1", promptKey = "") {
  return crypto.createHash("sha256").update(`${templateVersion}::${String(promptKey).trim().toLowerCase()}`).digest("hex");
}

function getOrSetPublicCache(templateVersion, promptKey, computeFn) {
  const key = buildCacheKey(templateVersion, promptKey);
  if (publicResponseCache.has(key)) {
    return { hit: true, value: publicResponseCache.get(key) };
  }
  const value = computeFn();
  publicResponseCache.set(key, value);
  return { hit: false, value };
}

module.exports.levenshtein = levenshtein;
module.exports.hybridSearchCatalog = hybridSearchCatalog;
module.exports.buildCacheKey = buildCacheKey;
module.exports.getOrSetPublicCache = getOrSetPublicCache;

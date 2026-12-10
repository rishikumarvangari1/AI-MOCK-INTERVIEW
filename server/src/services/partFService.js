const { matchResumeToJd } = require("./partEService");

const ATS_HONESTY_NOTICE =
  "Real ATS products differ. No check here predicts any company's system. This shows extracted plain text and structural parsing risks.";

const STANDARD_HEADINGS = [
  "summary",
  "objective",
  "experience",
  "work experience",
  "employment",
  "education",
  "skills",
  "technical skills",
  "projects",
  "certifications",
  "achievements",
];

function simulateAtsParse(rawText = "") {
  const text = String(rawText || "").slice(0, 30000);
  const lines = text.split(/\r?\n/);
  const plainTextView = lines
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");

  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}/);
  const links = Array.from(
    new Set(text.match(/https?:\/\/[^\s)]+|(?:github\.com|linkedin\.com)\/[^\s)]+/gi) || [])
  ).slice(0, 10);

  const lowerLines = lines.map((l) => l.trim().toLowerCase());
  const detectedSections = STANDARD_HEADINGS.filter((heading) =>
    lowerLines.some((line) => line === heading || line.startsWith(`${heading}:`))
  );

  const dateMatches =
    text.match(
      /\b(?:19|20)\d{2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(?:19|20)\d{2}\b/gi
    ) || [];

  const jdMatch = matchResumeToJd({ resumeText: text, jdText: text });
  const skills = jdMatch.matched || [];

  const findings = [];

  if (plainTextView.length < 120) {
    findings.push({
      id: "low-text",
      severity: "high",
      message:
        "Very little extractable text detected. If you uploaded a PDF, it may be image-based or scanned.",
    });
  }

  const pipeOrTabLines = lines.filter((l) => (l.match(/\|/g) || []).length >= 2 || /\t{2,}/.test(l));
  if (pipeOrTabLines.length >= 2) {
    findings.push({
      id: "table-layout",
      severity: "medium",
      message:
        "Table-like delimiters (multiple '|' or tabs) detected. Some parsers scramble table cells across columns.",
    });
  }

  const multiSpaceLines = lines.filter((l) => /\S\s{4,}\S/.test(l.trim()));
  if (multiSpaceLines.length >= 3) {
    findings.push({
      id: "multi-column-hint",
      severity: "medium",
      message:
        "Multiple lines have wide internal spacing, which often indicates a two-column layout that can merge out of order.",
    });
  }

  if (!emailMatch && !phoneMatch) {
    findings.push({
      id: "missing-contact",
      severity: "medium",
      message:
        "No email address or phone number detected in plain text. Avoid putting contact info inside headers/footers or images.",
    });
  }

  if (dateMatches.length === 0) {
    findings.push({
      id: "missing-dates",
      severity: "low",
      message: "No clear year/date ranges detected (e.g., 2023–2025). Parsers rely on dates to order experience.",
    });
  }

  if (detectedSections.length < 2) {
    findings.push({
      id: "nonstandard-headings",
      severity: "medium",
      message:
        "Fewer than 2 standard section headings (Experience, Education, Skills, Projects) were detected.",
    });
  }

  return {
    honestyNotice: ATS_HONESTY_NOTICE,
    plainTextView,
    detected: {
      email: emailMatch ? emailMatch[0] : null,
      phone: phoneMatch ? phoneMatch[0] : null,
      links,
      sections: detectedSections,
      datesCount: dateMatches.length,
      skills,
    },
    findings,
  };
}

function extractNumbers(text = "") {
  return Array.from(new Set(String(text).match(/\b\d+(?:\.\d+)?%?\b/g) || []));
}

function validateTailoredSuggestion(originalText, proposedText, sourceCorpus, confirmedSkills = []) {
  const sourceLower = `${String(originalText)} ${String(sourceCorpus)}`.toLowerCase();
  const confirmedSet = new Set((confirmedSkills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean));

  const origNumbers = new Set(extractNumbers(sourceLower));
  const propNumbers = extractNumbers(proposedText);
  const inventedNumbers = propNumbers.filter((n) => !origNumbers.has(n));

  if (inventedNumbers.length > 0) {
    return {
      valid: false,
      reason: `Rejected: proposed text introduces unverified number(s): ${inventedNumbers.join(", ")}`,
    };
  }

  const propEmails = String(proposedText).match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  const hasNewEmail = propEmails.some((e) => !sourceLower.includes(e.toLowerCase()));
  if (hasNewEmail) {
    return { valid: false, reason: "Rejected: proposed text introduces an unverified email address." };
  }

  const propSkillCheck = matchResumeToJd({ resumeText: proposedText, jdText: proposedText }).matched || [];
  const unverifiedSkills = propSkillCheck.filter(
    (skill) => !sourceLower.includes(skill.toLowerCase()) && !confirmedSet.has(skill.toLowerCase())
  );

  if (unverifiedSkills.length > 0) {
    return {
      valid: false,
      reason: `Rejected: proposed text introduces unconfirmed skill(s): ${unverifiedSkills.join(", ")}`,
    };
  }

  return { valid: true, reason: null };
}

function buildTailoringWorkshop(resumeText = "", jdText = "", confirmedSkills = []) {
  const safeResume = String(resumeText || "").slice(0, 30000);
  const safeJd = String(jdText || "").slice(0, 15000);
  const match = matchResumeToJd({ resumeText: safeResume, jdText: safeJd });

  const rawLines = safeResume
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•]\s*/, "").trim())
    .filter((l) => l.length >= 25 && l.length <= 280);

  const confirmedValid = (confirmedSkills || [])
    .map((s) => String(s).trim())
    .filter(Boolean)
    .slice(0, 10);

  const suggestions = rawLines.slice(0, 8).map((bullet, idx) => {
    const bulletLower = bullet.toLowerCase();
    const relevantMatched = (match.matched || []).filter((kw) =>
      bulletLower.includes(kw.toLowerCase())
    );

    const usableConfirmed = confirmedValid.filter(
      (kw) =>
        (match.missing || []).some((m) => m.toLowerCase() === kw.toLowerCase()) &&
        !bulletLower.includes(kw.toLowerCase())
    );

    let proposed = bullet;
    if (usableConfirmed.length > 0 && idx === 0) {
      proposed = `${bullet.replace(/\.$/, "")}, applying ${usableConfirmed.slice(0, 2).join(" & ")}.`;
    } else if (relevantMatched.length > 0 && !/^(built|designed|implemented|developed|led|improved|created|reduced)/i.test(bullet)) {
      proposed = `Implemented ${bullet.charAt(0).toLowerCase()}${bullet.slice(1)}`;
    }

    const validation = validateTailoredSuggestion(bullet, proposed, safeResume, confirmedValid);

    return {
      bulletIndex: idx,
      original: bullet,
      proposed: validation.valid ? proposed : bullet,
      matchedKeywords: relevantMatched,
      validationPassed: validation.valid,
      validationNote: validation.reason || "Grounded in your original resume text.",
    };
  });

  return {
    honestyNotice:
      "Only accept rewordings that are 100% true for your experience. This workshop never invents employers, dates, or metrics.",
    matchingKeywords: match.matched || [],
    missingKeywords: match.missing || [],
    cosineSimilarity: match.tfidfCosine || 0,
    suggestions,
  };
}

function explainRegexTokens(pattern = "") {
  const src = String(pattern || "").slice(0, 500);
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\" && i + 1 < src.length) {
      const next = src[i + 1];
      const map = {
        d: "Any digit (0-9)",
        D: "Any non-digit",
        w: "Word character (letter, digit, _)",
        W: "Non-word character",
        s: "Whitespace (space, tab, newline)",
        S: "Non-whitespace character",
        b: "Word boundary",
      };
      tokens.push({ token: `\\${next}`, meaning: map[next] || `Escaped literal '${next}'` });
      i += 2;
      continue;
    }
    if (ch === "^") tokens.push({ token: "^", meaning: "Start of string (or line with /m)" });
    else if (ch === "$") tokens.push({ token: "$", meaning: "End of string (or line with /m)" });
    else if (ch === ".") tokens.push({ token: ".", meaning: "Any single character (except newline)" });
    else if (ch === "+") tokens.push({ token: "+", meaning: "1 or more of the previous token" });
    else if (ch === "*") tokens.push({ token: "*", meaning: "0 or more of the previous token" });
    else if (ch === "?") tokens.push({ token: "?", meaning: "0 or 1 of the previous token (optional)" });
    else if (ch === "|") tokens.push({ token: "|", meaning: "Alternation (OR)" });
    else if (ch === "(") tokens.push({ token: "(", meaning: "Start of capture group" });
    else if (ch === ")") tokens.push({ token: ")", meaning: "End of capture group" });
    else if (ch === "[") {
      const end = src.indexOf("]", i + 1);
      if (end !== -1) {
        const cls = src.slice(i, end + 1);
        tokens.push({ token: cls, meaning: `Character class matching any char in ${cls}` });
        i = end + 1;
        continue;
      }
      tokens.push({ token: "[", meaning: "Literal '['" });
    } else if (ch === "{") {
      const end = src.indexOf("}", i + 1);
      if (end !== -1) {
        const quant = src.slice(i, end + 1);
        tokens.push({ token: quant, meaning: `Quantifier ${quant} repetitions` });
        i = end + 1;
        continue;
      }
      tokens.push({ token: "{", meaning: "Literal '{'" });
    } else {
      tokens.push({ token: ch, meaning: `Literal '${ch}'` });
    }
    i += 1;
  }
  return tokens;
}

module.exports = {
  ATS_HONESTY_NOTICE,
  simulateAtsParse,
  validateTailoredSuggestion,
  buildTailoringWorkshop,
  explainRegexTokens,
};

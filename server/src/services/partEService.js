const { computeTfIdfCosine, normalizeTerm } = require("./resumeScoringService");

function hasWholeToken(text, term) {
  const escaped = String(term || "")
    .toLowerCase()
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!escaped) return false;
  // Use non-word boundaries so "c" does not match "cat", "r" does not match "report", "go" does not match "google"
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
  return pattern.test(String(text || ""));
}

const JD_SKILL_CATALOG = [
  "javascript", "typescript", "python", "java", "c", "c++", "c#", "go", "rust",
  "sql", "r", "react", "next.js", "node.js", "express", "mongodb", "postgresql",
  "redis", "docker", "kubernetes", "aws", "git", "rest api", "graphql", "tailwind css",
];

function matchResumeToJd({ resumeText = "", detectedSkills = [], jdText = "" }) {
  const jdLower = String(jdText || "").toLowerCase();
  const resumeLower = String(resumeText || "").toLowerCase();
  const normalizedDetected = new Set(detectedSkills.map(normalizeTerm));

  const requiredSkills = JD_SKILL_CATALOG.filter((skill) => hasWholeToken(jdLower, skill));
  const matched = [];
  const missing = [];

  for (const skill of requiredSkills) {
    if (normalizedDetected.has(skill) || hasWholeToken(resumeLower, skill)) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  const coveragePct = requiredSkills.length
    ? Math.round((matched.length / requiredSkills.length) * 100)
    : 0;
  const tfidfCosine = computeTfIdfCosine(resumeText, jdText);
  const overallMatch = Math.round(0.6 * coveragePct + 0.4 * Math.round(tfidfCosine * 100));

  return {
    requiredSkills,
    matched,
    missing,
    coveragePct,
    tfidfCosine,
    overallMatch,
    honestyNotice: "Only add skills or tools to your resume if you have genuine hands-on experience with them.",
  };
}

function computeTopicMastery(interviews = [], nowMs = Date.now()) {
  const ALPHA = 0.3;
  const byTopic = new Map();

  const sorted = [...interviews].sort(
    (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );

  for (const session of sorted) {
    const score = Number(session.score);
    if (!Number.isFinite(score)) continue;
    const topic = session.domain || "General";
    const ts = new Date(session.createdAt || nowMs).getTime();
    const prev = byTopic.get(topic) || { mastery: score, attempts: 0, lastTs: ts };
    const mastery =
      prev.attempts === 0 ? score : ALPHA * score + (1 - ALPHA) * prev.mastery;
    byTopic.set(topic, {
      mastery,
      attempts: prev.attempts + 1,
      lastTs: Math.max(prev.lastTs, ts),
    });
  }

  return [...byTopic.entries()].map(([topic, data]) => {
    const daysSince = Math.max(0, (nowMs - data.lastTs) / (1000 * 60 * 60 * 24));
    const decayed = Math.round(data.mastery * Math.exp(-daysSince / 45) * 10) / 10;
    const confidence = Math.round(Math.min(1, data.attempts / 5) * 100) / 100;
    let band = "Not enough data";
    if (data.attempts >= 1) {
      band = decayed >= 75 ? "Strong" : decayed >= 50 ? "Improving" : "Needs practice";
    }
    return {
      topic,
      attempts: data.attempts,
      rawMastery: Math.round(data.mastery * 10) / 10,
      decayedMastery: decayed,
      confidence,
      band,
    };
  });
}

function computeOfferComparison(offers = [], weights = {}) {
  const wPay = Number(weights.pay ?? 0.5);
  const wBenefits = Number(weights.benefits ?? 0.25);
  const wGrowth = Number(weights.growth ?? 0.25);
  const weightSum = Math.max(0.0001, wPay + wBenefits + wGrowth);

  const normalized = offers.map((o) => {
    const fixedPay = Math.max(0, Number(o.fixedPay) || 0);
    const variablePay = Math.max(0, Number(o.variablePay) || 0);
    const joiningBonus = Math.max(0, Number(o.joiningBonus) || 0);
    const totalComp = fixedPay + variablePay + joiningBonus;
    const benefitsScore = Math.min(10, Math.max(0, Number(o.benefitsRating) || 0));
    const growthScore = Math.min(10, Math.max(0, Number(o.growthRating) || 0));
    return { ...o, fixedPay, variablePay, joiningBonus, totalComp, benefitsScore, growthScore };
  });

  const maxComp = Math.max(1, ...normalized.map((o) => o.totalComp));

  return normalized.map((o) => {
    const payNorm = (o.totalComp / maxComp) * 100;
    const benNorm = o.benefitsScore * 10;
    const growthNorm = o.growthScore * 10;
    const weightedScore = Math.round(
      ((wPay * payNorm + wBenefits * benNorm + wGrowth * growthNorm) / weightSum) * 10
    ) / 10;
    return {
      company: String(o.company || "Offer"),
      role: String(o.role || ""),
      totalComp: o.totalComp,
      benefitsScore: o.benefitsScore,
      growthScore: o.growthScore,
      weightedScore,
    };
  });
}

function checkStarStory(story = {}) {
  const combined = `${story.situation || ""} ${story.task || ""} ${story.action || ""} ${story.result || ""}`.trim();
  const words = combined ? combined.split(/\s+/).length : 0;
  return {
    hasSituationAndTask: String(story.situation || "").trim().length >= 15 && String(story.task || "").trim().length >= 10,
    usesFirstPerson: /\b(i|my|me)\b/i.test(String(story.action || "")),
    hasMeasurableResult: /\d+|%|faster|reduced|increased|saved|improved/i.test(String(story.result || "")),
    withinTwoMinutes: words > 0 && words <= 320,
    wordCount: words,
  };
}

module.exports = {
  hasWholeToken,
  matchResumeToJd,
  computeTopicMastery,
  computeOfferComparison,
  checkStarStory,
};

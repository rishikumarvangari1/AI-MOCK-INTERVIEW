const { DOMAINS, resolveDomain } = require("../config/domains");

const SKILL_SYNONYMS = {
  js: "javascript",
  "javascript es6": "javascript",
  ts: "typescript",
  py: "python",
  node: "node.js",
  nodejs: "node.js",
  reactjs: "react",
  nextjs: "next.js",
  postgres: "postgresql",
  mongo: "mongodb",
  k8s: "kubernetes",
  ml: "machine learning",
  ai: "artificial intelligence",
  css3: "css",
  html5: "html",
  "c#": "csharp",
  "c++": "cpp",
  rest: "rest api",
  restful: "rest api",
};

const CATEGORY_MAP = {
  Languages: ["javascript", "typescript", "python", "java", "go", "rust", "c++", "csharp", "sql", "php", "ruby", "swift", "kotlin", "dart", "bash"],
  Frontend: ["react", "next.js", "html", "css", "tailwind css", "vue", "angular", "accessibility", "figma"],
  Backend: ["node.js", "express", "spring boot", "django", "fastapi", "rest api", "graphql", "microservices"],
  DataAndAI: ["postgresql", "mysql", "mongodb", "redis", "machine learning", "nlp", "rag", "spark", "excel", "power bi", "tableau"],
  CloudAndDevOps: ["aws", "docker", "kubernetes", "terraform", "linux", "ci/cd", "git", "prometheus", "grafana"],
};

function normalizeTerm(term) {
  const clean = String(term || "").toLowerCase().trim();
  return SKILL_SYNONYMS[clean] || clean;
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9.+/#-]+/g, " ")
    .split(/\s+/)
    .map(normalizeTerm)
    .filter((t) => t.length >= 2);
}

function computeTf(tokens) {
  const counts = new Map();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) || 0) + 1);
  }
  const total = Math.max(1, tokens.length);
  const tf = new Map();
  for (const [k, v] of counts.entries()) {
    tf.set(k, v / total);
  }
  return tf;
}

/**
 * Genuine TF-IDF + Cosine Similarity between two documents (resume text vs target role profile).
 */
function computeTfIdfCosine(textA, textB) {
  const tokensA = tokenize(textA);
  const tokensB = tokenize(textB);
  if (!tokensA.length || !tokensB.length) return 0;

  const tfA = computeTf(tokensA);
  const tfB = computeTf(tokensB);
  const vocab = new Set([...tfA.keys(), ...tfB.keys()]);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const term of vocab) {
    const df = (tfA.has(term) ? 1 : 0) + (tfB.has(term) ? 1 : 0);
    // Smooth IDF across the 2-document comparison corpus
    const idf = Math.log((2 + 1) / (df + 1)) + 1;
    const wA = (tfA.get(term) || 0) * idf;
    const wB = (tfB.get(term) || 0) * idf;
    dot += wA * wB;
    normA += wA * wA;
    normB += wB * wB;
  }

  if (normA === 0 || normB === 0) return 0;
  return Math.round((dot / (Math.sqrt(normA) * Math.sqrt(normB))) * 1000) / 1000;
}

function buildTargetProfileSkills(targetRole, resumeSkills = []) {
  const resolved = targetRole ? resolveDomain(targetRole) : null;
  if (resolved && resolved.focus) {
    const fromFocus = resolved.focus
      .split(",")
      .map((s) => normalizeTerm(s))
      .filter(Boolean);
    const fromTopics = (resolved.topics || [])
      .flatMap((t) => t.split(/[,&]/))
      .map((s) => normalizeTerm(s))
      .filter((s) => s.length >= 2);
    return {
      roleTitle: resolved.title,
      profileText: `${resolved.title} ${resolved.focus} ${(resolved.topics || []).join(" ")}`,
      targetSkills: Array.from(new Set([...fromFocus, ...fromTopics])).slice(0, 18),
    };
  }

  // Fallback: match against best domain or general engineering baseline
  const defaultDomain = DOMAINS[2]; // Full Stack Developer
  return {
    roleTitle: targetRole || defaultDomain.title,
    profileText: `${targetRole || defaultDomain.title} ${defaultDomain.focus}`,
    targetSkills: defaultDomain.focus
      .split(",")
      .map((s) => normalizeTerm(s))
      .filter(Boolean),
  };
}

function computeResumeRoleFit({
  resumeText = "",
  detectedSkills = [],
  targetRole = "",
  structureScore = 70,
}) {
  const normalizedDetected = new Set(detectedSkills.map(normalizeTerm));
  const lowerText = String(resumeText || "").toLowerCase();
  const { roleTitle, profileText, targetSkills } = buildTargetProfileSkills(
    targetRole,
    detectedSkills
  );

  const matchedSkills = [];
  const missingSkills = [];

  for (const skill of targetSkills) {
    const inDetected = normalizedDetected.has(skill);
    const inText =
      lowerText.includes(skill) ||
      Object.entries(SKILL_SYNONYMS).some(
        ([alias, canonical]) => canonical === skill && lowerText.includes(alias)
      );
    if (inDetected || inText) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const keywordCoveragePct = targetSkills.length
    ? Math.round((matchedSkills.length / targetSkills.length) * 100)
    : 0;

  const tfidfCosineSimilarity = computeTfIdfCosine(resumeText, profileText);
  const tfidfCosinePct = Math.round(tfidfCosineSimilarity * 100);
  const safeStructure = Math.max(0, Math.min(100, Number(structureScore) || 0));

  const suitabilityScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        0.55 * keywordCoveragePct +
          0.35 * tfidfCosinePct +
          0.1 * safeStructure
      )
    )
  );

  // Category distribution for Histogram
  const categoryDistribution = Object.entries(CATEGORY_MAP).map(
    ([category, items]) => {
      const found = items.filter(
        (item) => normalizedDetected.has(item) || lowerText.includes(item)
      ).length;
      return {
        category,
        matched: found,
        total: items.length,
        coveragePct: Math.round((found / Math.max(1, items.length)) * 100),
      };
    }
  );

  return {
    targetRole: roleTitle,
    suitabilityScore,
    keywordCoveragePct,
    tfidfCosineSimilarity,
    tfidfCosinePct,
    matchedSkills,
    missingSkills,
    strengthVsGap: {
      matchedCount: matchedSkills.length,
      missingCount: missingSkills.length,
    },
    categoryDistribution,
    formulaDescription:
      "Suitability Score = 0.55 × Keyword Coverage (%) + 0.35 × TF-IDF Cosine Similarity (%) + 0.10 × Resume Structure Score (%). Measures lexical/skill overlap, not guaranteed hiring.",
  };
}

module.exports = {
  SKILL_SYNONYMS,
  normalizeTerm,
  computeTfIdfCosine,
  computeResumeRoleFit,
};

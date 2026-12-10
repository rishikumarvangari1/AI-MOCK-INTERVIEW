// Part G Pure Services (F106-F134) — deterministic, privacy-preserving, no out-of-scope features

const SENSITIVE_GD_TOPICS = ["politics", "religion", "election", "caste", "communal", "war"];

const GD_TOPICS = [
  { id: "gd-ai-edu", topic: "AI tools in university education: helper or crutch?", category: "education", reviewedAt: "2026-12-01" },
  { id: "gd-remote", topic: "Remote vs hybrid work for early-career engineers", category: "work-culture", reviewedAt: "2026-12-01" },
  { id: "gd-oss", topic: "Open-source contributions vs academic grades in skill building", category: "technology", reviewedAt: "2026-12-01" },
  { id: "gd-privacy", topic: "Data privacy trade-offs in free consumer apps", category: "ethics", reviewedAt: "2026-12-01" },
];

const GENERIC_ROUND_TEMPLATES = [
  { id: "oa", name: "Online Assessment", durationMin: 45, mix: "MCQs + 2 coding problems", tips: ["Read constraints before coding", "Test edge cases"] },
  { id: "phone", name: "Phone Screen", durationMin: 20, mix: "Intro + 2 core concept questions", tips: ["Keep intro under 90s", "Clarify requirements"] },
  { id: "technical", name: "Technical Round", durationMin: 45, mix: "Project deep-dive + DSA/SQL + debugging", tips: ["Think aloud", "State time/space trade-offs"] },
  { id: "managerial", name: "Managerial Round", durationMin: 30, mix: "Ownership, trade-offs, conflict resolution", tips: ["Use STAR format", "Focus on 'I' actions"] },
  { id: "hr", name: "HR Round", durationMin: 20, mix: "Motivation, strengths, logistics", tips: ["Be honest and concise", "Prepare 2 thoughtful questions"] },
];

const CS_REVISION_SHEETS = [
  {
    id: "dbms",
    title: "DBMS & SQL Fundamentals",
    lastReviewed: "2026-12-01",
    sources: ["PostgreSQL Official Docs", "Silberschatz Database System Concepts"],
    keyPoints: [
      "ACID: Atomicity, Consistency, Isolation, Durability",
      "1NF (atomic values), 2NF (no partial dependency), 3NF (no transitive dependency), BCNF",
      "B-Tree indexes speed up equality/range lookups but add write overhead on INSERT/UPDATE/DELETE",
    ],
    gotchas: ["NULL != NULL in SQL — always use IS NULL", "HAVING filters groups after GROUP BY; WHERE filters rows before"],
  },
  {
    id: "os",
    title: "Operating Systems Core",
    lastReviewed: "2026-12-01",
    sources: ["OSTEP (Operating Systems: Three Easy Pieces)"],
    keyPoints: [
      "Process has isolated address space; Threads share heap/code within a process",
      "Deadlock 4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait",
      "Virtual memory maps virtual pages to physical frames via Page Table + TLB cache",
    ],
    gotchas: ["Mutex is ownership-based locking; Semaphore is a signaling counter"],
  },
  {
    id: "networks",
    title: "Computer Networks & HTTP",
    lastReviewed: "2026-12-01",
    sources: ["MDN HTTP Docs", "RFC 9110"],
    keyPoints: [
      "TCP 3-way handshake: SYN -> SYN-ACK -> ACK (reliable, ordered); UDP is connectionless",
      "HTTPS = HTTP over TLS (asymmetric handshake for key exchange, symmetric encryption for data)",
      "Status codes: 2xx Success, 3xx Redirect, 4xx Client Error, 5xx Server Error",
    ],
    gotchas: ["401 Unauthorized means unauthenticated; 403 Forbidden means authenticated but not permitted"],
  },
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    lastReviewed: "2026-12-01",
    sources: ["CLRS Introduction to Algorithms"],
    keyPoints: [
      "Hash Table: O(1) average lookup; Binary Search: O(log n) on sorted arrays",
      "BFS uses a Queue (shortest unweighted path); DFS uses a Stack/Recursion",
      "Dynamic Programming = Overlapping Subproblems + Optimal Substructure",
    ],
    gotchas: ["Always check empty array, single-element, and negative-number edge cases"],
  },
];

// F106: Project Deep-Dive Questions quoting exact resume lines
function generateProjectDeepDive(resumeText = "") {
  const lines = String(resumeText || "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•]\s*/, "").trim())
    .filter((l) => l.length >= 20);

  if (lines.length === 0) {
    return {
      needsMoreDetail: true,
      message: "Please add at least one project bullet (20+ characters) so questions quote your real work.",
      questions: [],
    };
  }

  const questions = lines.slice(0, 6).map((line, idx) => ({
    id: `pdd-${idx + 1}`,
    sourceLine: line,
    question:
      idx % 3 === 0
        ? `Regarding "${line}", what architecture or data-model trade-offs did you make, and what would you change today?`
        : idx % 3 === 1
        ? `On "${line}", what was the hardest bug you encountered and how did you test the fix?`
        : `For "${line}", how did you measure or verify that your implementation worked reliably under edge cases?`,
  }));

  return { needsMoreDetail: false, questions };
}

// F107: College Viva & Project Defence Practice
function buildVivaPack({ title = "", abstract = "", techStack = "", modules = "", challenges = "" }) {
  const safe = (v) => (String(v || "").trim() ? String(v).trim() : "[add details]");
  const projectTitle = safe(title);
  const questions = [
    { section: "Problem Statement", question: `What core problem does "${projectTitle}" solve?`, outline: safe(abstract) },
    { section: "Tech Stack", question: `Why did you choose ${safe(techStack)} over alternatives?`, outline: `Stack: ${safe(techStack)}` },
    { section: "Architecture & Modules", question: "Walk through the main modules and data flow.", outline: safe(modules) },
    { section: "Challenges & Testing", question: "What technical challenges did you face and how did you test?", outline: safe(challenges) },
    { section: "Limitations & Future Scope", question: "What are the current limitations and realistic next steps?", outline: "[add details]" },
  ];
  return { title: projectTitle, questions };
}

// F108: Solo GD topic filter + simulated turns
function isGdTopicSafe(topic = "") {
  const lower = String(topic || "").toLowerCase();
  return !SENSITIVE_GD_TOPICS.some((w) => lower.includes(w));
}

function generateSimulatedGdTurns(topic = "", userTurn = "") {
  if (!isGdTopicSafe(topic)) {
    return { blocked: true, message: "Sensitive political/religious topics are filtered by default. Pick an evergreen topic." };
  }
  return {
    blocked: false,
    turns: [
      {
        speaker: "Participant A (AI-Simulated • Optimistic)",
        text: `On "${topic}", structured adoption with clear guidelines helps learners build fundamentals faster.`,
      },
      {
        speaker: "Participant B (AI-Simulated • Cautious)",
        text: userTurn
          ? `Building on your point ("${String(userTurn).slice(0, 60)}"), we must also verify accuracy and avoid over-reliance.`
          : `We should balance benefits with clear verification rules so quality does not drop.`,
      },
    ],
  };
}

// F110: "Tell Me About Yourself" Builder (strictly from user inputs)
function buildIntroDraft({ name = "", education = "", project = "", skills = "", goal = "", variant = "fresher", wpm = 130 }) {
  const parts = [];
  if (name || education) parts.push(`Hi, I'm ${name || "[your name]"}, ${education ? `currently ${education}` : ""}.`.trim());
  if (skills) parts.push(`My core skills include ${skills}.`);
  if (project) parts.push(`Recently, I worked on ${project}.`);
  if (goal) parts.push(`I'm looking for ${variant === "internship" ? "an internship" : "a role"} where I can contribute to ${goal}.`);
  const draft = parts.join(" ").trim();
  const wordCount = draft ? draft.split(/\s+/).length : 0;
  const safeWpm = Math.max(80, Math.min(220, Number(wpm) || 130));
  const estimatedSeconds = Math.round((wordCount / safeWpm) * 60);
  return { draft, wordCount, estimatedSeconds, variant };
}

// F117: "Teach It Back" Feynman check
function evaluateTeachBack(explanation = "", requiredConcepts = []) {
  const lower = String(explanation || "").toLowerCase();
  const covered = [];
  const missing = [];
  for (const c of requiredConcepts) {
    if (lower.includes(String(c).toLowerCase())) covered.push(c);
    else missing.push(c);
  }
  return { covered, missing, coveragePct: requiredConcepts.length ? Math.round((covered.length / requiredConcepts.length) * 100) : 0 };
}

// F126: Paste-an-Email Status Extractor (deterministic proposal, requires user confirmation)
function parseRecruiterEmail(emailText = "") {
  const text = String(emailText || "").slice(0, 8000);
  const dateMatch = text.match(/\b(?:\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,?\s+\d{4})?)\b/i);
  const timeMatch = text.match(/\b\d{1,2}:\d{2}\s*(?:am|pm|ist|utc|est|pst)?\b/i);
  const stage =
    /offer/i.test(text)
      ? "offer"
      : /interview|schedule|round|zoom|meet/i.test(text)
      ? "interview"
      : /assessment|test|hackerrank|codility/i.test(text)
      ? "assessment"
      : "applied";
  return {
    requiresConfirmation: true,
    proposed: {
      detectedStage: stage,
      detectedDate: dateMatch ? dateMatch[0] : null,
      detectedTime: timeMatch ? timeMatch[0] : null,
    },
  };
}

module.exports = {
  GD_TOPICS,
  GENERIC_ROUND_TEMPLATES,
  CS_REVISION_SHEETS,
  generateProjectDeepDive,
  buildVivaPack,
  isGdTopicSafe,
  generateSimulatedGdTurns,
  buildIntroDraft,
  evaluateTeachBack,
  parseRecruiterEmail,
};

// F109: Case Study & Guesstimate Practice (sourced original cases + estimation unit check)
const CASE_LIBRARY = [
  {
    id: "case-url-shortener",
    title: "Estimate Daily Storage for a Campus URL Shortener",
    category: "guesstimate",
    source: "Original curriculum fixture (reviewed 2026-12-01)",
    framework: ["Clarify scope (users, retention)", "Estimate daily writes", "Multiply by bytes per record", "Sanity check"],
    sampleOutline: "10,000 students × 2 links/day = 20,000 links/day × 500 bytes ≈ 10 MB/day (~3.65 GB/year).",
  },
  {
    id: "case-cafeteria-queue",
    title: "Reduce Peak Lunch Queue Wait Time in College Cafeteria",
    category: "product-ops",
    source: "Original curriculum fixture (reviewed 2026-12-01)",
    framework: ["Measure arrival rate vs service rate", "Identify bottleneck (payment vs plating)", "Propose pre-order / express counter"],
    sampleOutline: "Separate beverages/pre-packed items into an express lane and enable UPI pre-ordering.",
  },
];

// F111: Communication & English Lab (deterministic grammar keys)
const ENGLISH_EXERCISES = [
  {
    id: "eng-1",
    prompt: "Choose the clearest sentence for a status update:",
    options: [
      "The API bug was kind of fixed by me yesterday.",
      "I fixed the API timeout bug yesterday and added a regression test.",
      "Yesterday there was fixing of the API bug done.",
    ],
    answerIndex: 1,
    explanation: "Active voice with specific outcome ('fixed the API timeout bug' + 'added a regression test') is clearest.",
  },
  {
    id: "eng-2",
    prompt: "Select the correct subject-verb agreement:",
    options: [
      "The list of test cases are ready for review.",
      "The list of test cases is ready for review.",
    ],
    answerIndex: 1,
    explanation: "The subject is singular ('list'), so use 'is'.",
  },
];

// F122: Career Path Explorer (strictly sourced, zero invented salary/demand claims)
const CAREER_PATHS = [
  {
    id: "backend-eng",
    title: "Backend Software Engineer",
    responsibilities: ["Design REST/GraphQL APIs", "Model relational & NoSQL databases", "Write automated integration tests"],
    coreSkills: ["Node.js / Python / Java", "SQL & Indexing", "HTTP, Auth & Caching"],
    sources: ["roadmap.sh Backend Guide", "MDN Web Docs"],
    lastReviewed: "2026-12-01",
  },
  {
    id: "frontend-eng",
    title: "Frontend Engineer",
    responsibilities: ["Build accessible UI components", "Manage client state & API integration", "Optimize Core Web Vitals"],
    coreSkills: ["TypeScript & React", "HTML/CSS & WCAG A11y", "Testing & Bundling"],
    sources: ["web.dev Learn Accessibility", "React Official Docs"],
    lastReviewed: "2026-12-01",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    responsibilities: ["Clean and join tabular datasets", "Write analytical SQL queries", "Build clear charts and summaries"],
    coreSkills: ["SQL (JOIN, GROUP BY, Window Functions)", "Python / Pandas or Spreadsheets", "Data Visualization"],
    sources: ["PostgreSQL Tutorial", "Pandas Official Docs"],
    lastReviewed: "2026-12-01",
  },
];

// F116: Daily Personal Question (no streak pressure)
const DAILY_QUESTIONS = [
  { id: "dq-1", domain: "Backend", question: "When should you use a database transaction, and what does Atomicity guarantee?" },
  { id: "dq-2", domain: "Frontend", question: "How do you prevent Cross-Site Scripting (XSS) when rendering user-supplied text?" },
  { id: "dq-3", domain: "SQL", question: "Explain the difference between WHERE and HAVING with a concrete example." },
  { id: "dq-4", domain: "System Design", question: "Why do we add rate limiting to authentication endpoints?" },
];

function getDailyPersonalQuestion(date = new Date()) {
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  const picked = DAILY_QUESTIONS[Math.abs(dayOfYear) % DAILY_QUESTIONS.length];
  return { ...picked, note: "Optional daily practice — skipping is free, no streak penalties." };
}

// F133: Question-Level Performance Insights with sample-size guard
function computePerformanceInsights(interviews = []) {
  const count = Array.isArray(interviews) ? interviews.length : 0;
  if (count < 3) {
    return {
      sufficientData: false,
      sampleSize: count,
      message: `Complete at least 3 mock interviews to unlock pattern insights (currently ${count}).`,
      insights: [],
    };
  }
  const avgScore =
    interviews.reduce((sum, i) => sum + (Number(i.overallScore) || 0), 0) / count;
  return {
    sufficientData: true,
    sampleSize: count,
    averageScore: Number(avgScore.toFixed(2)),
    confidenceNote: `Based on ${count} recorded sessions (descriptive summary, not causal).`,
    insights: [
      `Your average score across ${count} sessions is ${avgScore.toFixed(1)}/10.`,
      "Review missed key points in the Mistake Notebook to target weak topics first.",
    ],
  };
}

module.exports.CASE_LIBRARY = CASE_LIBRARY;
module.exports.ENGLISH_EXERCISES = ENGLISH_EXERCISES;
module.exports.CAREER_PATHS = CAREER_PATHS;
module.exports.getDailyPersonalQuestion = getDailyPersonalQuestion;
module.exports.computePerformanceInsights = computePerformanceInsights;

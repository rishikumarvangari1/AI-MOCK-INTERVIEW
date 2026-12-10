const FALLBACK_QUESTIONS = {
  python: [
    {
      text: "Explain the difference between a Python list, tuple, and generator expression, and when you would prefer a generator in production.",
      level: "beginner",
      topic: "Generators, Iterators & Decorators",
    },
    {
      text: "How does Python's Global Interpreter Lock (GIL) affect CPU-bound vs I/O-bound workloads, and what concurrency primitives solve each?",
      level: "intermediate",
      topic: "Concurrency & AsyncIO",
    },
    {
      text: "Design a reusable Python decorator that retries transient network failures with exponential backoff while preserving wrapped function metadata.",
      level: "advanced",
      topic: "Generators, Iterators & Decorators",
    },
  ],
  java: [
    {
      text: "Compare HashMap, LinkedHashMap, and ConcurrentHashMap in Java, including time complexity and thread-safety guarantees.",
      level: "beginner",
      topic: "Collections & Streams",
    },
    {
      text: "How does Spring Boot auto-configuration work under the hood, and how do you safely manage database transactions across service boundaries?",
      level: "intermediate",
      topic: "Spring Boot & REST APIs",
    },
    {
      text: "Walk through how you would diagnose a production JVM memory leak and high GC pause latency.",
      level: "advanced",
      topic: "JVM Internals & Garbage Collection",
    },
  ],
  javascript: [
    {
      text: "Explain lexical closures in JavaScript with a practical use case and a common pitfall to avoid.",
      level: "beginner",
      topic: "Execution Context & Closures",
    },
    {
      text: "Trace the execution order of synchronous code, microtasks (Promises), and macrotasks (setTimeout) in the JavaScript event loop.",
      level: "intermediate",
      topic: "Event Loop & Asynchronous JS",
    },
    {
      text: "How would you design a type-safe API client in TypeScript with automatic request cancellation and retry handling?",
      level: "advanced",
      topic: "TypeScript Type System",
    },
  ],
  react: [
    {
      text: "Explain how React reconciliation uses keys in lists and why using array indices as keys can introduce state bugs.",
      level: "beginner",
      topic: "React Rendering & Reconciliation",
    },
    {
      text: "When should you derive state during render instead of synchronizing it with useEffect? Give a concrete example.",
      level: "intermediate",
      topic: "Hooks, Effects & Custom Hooks",
    },
    {
      text: "Describe your process for diagnosing and fixing slow React renders and Core Web Vitals (LCP/INP) regressions.",
      level: "advanced",
      topic: "Performance Optimization & Memoization",
    },
  ],
  fullstack: [
    {
      text: "Design a secure authentication flow for a React + Express web application, comparing HTTP-only cookies vs Bearer tokens.",
      level: "beginner",
      topic: "Authentication & Web Security",
    },
    {
      text: "How do you prevent N+1 queries, race conditions, and duplicate record creation on retried POST requests?",
      level: "intermediate",
      topic: "Node.js & REST API Design",
    },
    {
      text: "Architect a scalable file-processing pipeline (e.g. resume parsing and AI analysis) that stays responsive under traffic spikes.",
      level: "advanced",
      topic: "System Design & Deployment",
    },
  ],
  "data-analyst": [
    {
      text: "Explain the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN, and how duplicate keys affect aggregations.",
      level: "beginner",
      topic: "SQL & Analytical Queries",
    },
    {
      text: "A product's weekly active users dropped 14% overnight. Walk through your structured investigation and validation steps.",
      level: "intermediate",
      topic: "KPI & Business Metrics Design",
    },
    {
      text: "How would you use SQL window functions (ROW_NUMBER, LAG, moving averages) to compute 30-day cohort retention?",
      level: "advanced",
      topic: "SQL & Analytical Queries",
    },
  ],
  "data-scientist": [
    {
      text: "Explain the bias-variance trade-off and how regularization (L1 vs L2) influences model generalization.",
      level: "beginner",
      topic: "Supervised Learning Algorithms",
    },
    {
      text: "For a highly imbalanced fraud detection dataset (0.5% positive), which metrics and validation splits would you choose and why?",
      level: "intermediate",
      topic: "Model Evaluation & Validation",
    },
    {
      text: "Design an A/B experiment to test a new ranking model, including sample size, guardrail metrics, and peeking hazards.",
      level: "advanced",
      topic: "Experimentation & A/B Testing",
    },
  ],
  "ai-ml": [
    {
      text: "Compare RAG (Retrieval-Augmented Generation) and fine-tuning. When is each approach preferred in production?",
      level: "beginner",
      topic: "RAG & Prompt Engineering",
    },
    {
      text: "How do you evaluate an LLM application for hallucination, latency, and prompt injection resilience before release?",
      level: "intermediate",
      topic: "MLOps, Monitoring & Safety",
    },
    {
      text: "Explain how attention complexity scales with sequence length and techniques used to optimize LLM serving throughput.",
      level: "advanced",
      topic: "Inference Optimization & Serving",
    },
  ],
  sql: [
    {
      text: "Explain the difference between WHERE and HAVING clauses and the logical evaluation order of a SELECT query.",
      level: "beginner",
      topic: "Joins, Subqueries & CTEs",
    },
    {
      text: "How do composite B-tree indexes work, and why does column order matter for equality vs range predicates?",
      level: "intermediate",
      topic: "Indexing & Query Execution Plans",
    },
    {
      text: "Compare READ COMMITTED, REPEATABLE READ, and SERIALIZABLE isolation levels and the anomalies each prevents.",
      level: "advanced",
      topic: "Transactions & Isolation Levels",
    },
  ],
  cloud: [
    {
      text: "Explain the principle of least privilege in cloud IAM and how you would scope permissions for an application backend.",
      level: "beginner",
      topic: "IAM & Cloud Security",
    },
    {
      text: "Design a multi-AZ web architecture with public load balancers, private app subnets, and managed databases.",
      level: "intermediate",
      topic: "Networking, VPCs & Load Balancing",
    },
    {
      text: "How do you design RPO/RTO targets and automated failover drills for a business-critical cloud service?",
      level: "advanced",
      topic: "High Availability & Disaster Recovery",
    },
  ],
  devops: [
    {
      text: "Explain the benefits of multi-stage Docker builds and running containers as non-root users.",
      level: "beginner",
      topic: "Containers & Docker",
    },
    {
      text: "Compare blue-green and canary deployment strategies, including automated rollback triggers.",
      level: "intermediate",
      topic: "CI/CD Pipelines & Release Strategies",
    },
    {
      text: "A Kubernetes service is experiencing CrashLoopBackOff and intermittent 502s. Walk through your triage workflow.",
      level: "advanced",
      topic: "Kubernetes Orchestration",
    },
  ],
  hr: [
    {
      text: "Tell me about yourself and what draws you specifically to this role and career track.",
      level: "beginner",
      topic: "Self Introduction & Career Story",
    },
    {
      text: "What is a constructive piece of feedback you received recently, and how did you act on it?",
      level: "intermediate",
      topic: "Handling Feedback & Deadlines",
    },
    {
      text: "Where do you want to grow over the next 2–3 years, and how does this role align with those goals?",
      level: "advanced",
      topic: "Career Trajectory & Questions",
    },
  ],
  behavioral: [
    {
      text: "Using the STAR method, describe a project you are most proud of and the specific impact your work delivered.",
      level: "beginner",
      topic: "Ownership & Initiative (STAR)",
    },
    {
      text: "Tell me about a time you disagreed with a teammate or stakeholder on a technical decision. How did you resolve it?",
      level: "intermediate",
      topic: "Conflict Resolution & Persuasion",
    },
    {
      text: "Describe a situation where requirements were ambiguous and a deadline was tight. How did you prioritize and communicate trade-offs?",
      level: "advanced",
      topic: "Prioritization Under Pressure",
    },
  ],
  "software-testing": [
    {
      text: "Explain the test pyramid and how you decide what belongs in unit, integration, and end-to-end tests.",
      level: "beginner",
      topic: "Test Pyramid & QA Strategy",
    },
    {
      text: "How do you prevent flaky Playwright/Cypress UI tests in CI while still catching real regressions?",
      level: "intermediate",
      topic: "UI Automation (Playwright/Cypress)",
    },
    {
      text: "Design a test plan (functional, security, performance, edge cases) for a file-upload and AI-analysis API.",
      level: "advanced",
      topic: "API & Integration Testing",
    },
  ],
  cybersecurity: [
    {
      text: "Explain XSS vs CSRF vulnerabilities and the concrete defenses you apply for each in modern web apps.",
      level: "beginner",
      topic: "OWASP Top 10 & AppSec",
    },
    {
      text: "How should an application securely handle password storage, JWT lifecycle, and secret rotation?",
      level: "intermediate",
      topic: "Authentication, Cryptography & TLS",
    },
    {
      text: "Walk through how you would threat-model and harden a multi-tenant SaaS API that processes uploaded user documents.",
      level: "advanced",
      topic: "Threat Modeling & Vulnerability Assessment",
    },
  ],
};

const CODING_PROBLEMS = [
  {
    id: 1,
    text: "Two Sum Indices: Given an integer array `nums` and an integer `target`, return the indices of the two numbers that add up to `target`. Optimize for better than O(n^2) time.",
    level: "beginner",
    topic: "Hash Maps & Time Complexity",
    sampleInput: "nums = [2, 7, 11, 15], target = 9",
    sampleOutput: "[0, 1]",
    testCases: [
      { input: "nums = [2, 7, 11, 15], target = 9", expected: "[0, 1]" },
      { input: "nums = [3, 2, 4], target = 6", expected: "[1, 2]" },
      { input: "nums = [3, 3], target = 6", expected: "[0, 1]" },
    ],
  },
  {
    id: 2,
    text: "Valid Balanced Brackets: Given a string containing `()[]{}`, determine whether the brackets are opened and closed in valid nested order. Handle empty strings and odd lengths cleanly.",
    level: "intermediate",
    topic: "Stacks & Edge Cases",
    sampleInput: 's = "{[()]}"',
    sampleOutput: "true",
    testCases: [
      { input: 's = "{[()]}"', expected: "true" },
      { input: 's = "([)]"', expected: "false" },
      { input: 's = ""', expected: "true" },
    ],
  },
  {
    id: 3,
    text: "LRU Cache Design: Implement an LRU (Least Recently Used) cache supporting `get(key)` and `put(key, value)` in O(1) average time complexity with a fixed capacity.",
    level: "advanced",
    topic: "Data Structures & O(1) Design",
    sampleInput: "capacity = 2; put(1,1), put(2,2), get(1), put(3,3), get(2)",
    sampleOutput: "1, -1",
    testCases: [
      { input: "capacity = 2; put(1,1), put(2,2), get(1) -> 1", expected: "1" },
      { input: "after put(3,3), get(2) -> -1 (evicted)", expected: "-1" },
    ],
  },
  {
    id: 4,
    text: "Merge Sorted Arrays: Given two sorted integer arrays, return one sorted array containing every value from both inputs.",
    level: "beginner",
    topic: "Two Pointers & Arrays",
    sampleInput: "a = [1, 4, 8], b = [2, 4, 9]",
    sampleOutput: "[1, 2, 4, 4, 8, 9]",
    testCases: [
      { input: "a = [1, 4, 8], b = [2, 4, 9]", expected: "[1, 2, 4, 4, 8, 9]" },
      { input: "a = [], b = [3]", expected: "[3]" },
    ],
  },
  {
    id: 5,
    text: "First Non-Repeating Character: Return the index of the first character that occurs exactly once, or -1 if every character repeats.",
    level: "beginner",
    topic: "Hash Maps & Strings",
    sampleInput: 's = "swiss"',
    sampleOutput: "1",
    testCases: [
      { input: 's = "swiss"', expected: "1" },
      { input: 's = "aabb"', expected: "-1" },
    ],
  },
  {
    id: 6,
    text: "Rotate an Array: Rotate an integer array to the right by k positions in-place or with O(n) additional space. Handle k greater than the array length.",
    level: "beginner",
    topic: "Array Manipulation",
    sampleInput: "nums = [1, 2, 3, 4, 5], k = 2",
    sampleOutput: "[4, 5, 1, 2, 3]",
    testCases: [
      { input: "nums = [1, 2, 3, 4, 5], k = 2", expected: "[4, 5, 1, 2, 3]" },
      { input: "nums = [1, 2], k = 5", expected: "[2, 1]" },
    ],
  },
  {
    id: 7,
    text: "Longest Substring Without Repeats: Return the length of the longest substring containing no repeated characters.",
    level: "intermediate",
    topic: "Sliding Window",
    sampleInput: 's = "abcabcbb"',
    sampleOutput: "3",
    testCases: [
      { input: 's = "abcabcbb"', expected: "3" },
      { input: 's = "bbbbb"', expected: "1" },
    ],
  },
  {
    id: 8,
    text: "Group Anagrams: Group words that contain the same letters, ignoring character order. Return each word in exactly one group.",
    level: "intermediate",
    topic: "Hashing & String Normalization",
    sampleInput: 'words = ["eat", "tea", "tan", "ate"]',
    sampleOutput: '[["eat", "tea", "ate"], ["tan"]]',
    testCases: [
      { input: 'words = ["eat", "tea", "tan", "ate"]', expected: '[["eat", "tea", "ate"], ["tan"]]' },
      { input: 'words = [""]', expected: '[[""]]' },
    ],
  },
  {
    id: 9,
    text: "Binary Search Boundaries: In a sorted array, return the first index of target, or -1 when it is absent. The array may contain duplicates.",
    level: "intermediate",
    topic: "Binary Search & Invariants",
    sampleInput: "nums = [1, 2, 2, 2, 5], target = 2",
    sampleOutput: "1",
    testCases: [
      { input: "nums = [1, 2, 2, 2, 5], target = 2", expected: "1" },
      { input: "nums = [1, 3, 5], target = 4", expected: "-1" },
    ],
  },
  {
    id: 10,
    text: "Top K Frequent Values: Return the k most frequent integers. Explain how your approach handles ties and its time complexity.",
    level: "intermediate",
    topic: "Frequency Maps & Heaps",
    sampleInput: "nums = [4, 4, 1, 1, 1, 2], k = 2",
    sampleOutput: "[1, 4]",
    testCases: [
      { input: "nums = [4, 4, 1, 1, 1, 2], k = 2", expected: "[1, 4]" },
      { input: "nums = [7], k = 1", expected: "[7]" },
    ],
  },
  {
    id: 11,
    text: "Product Except Self: Return an array where each position is the product of every input value except the value at that position, without division.",
    level: "intermediate",
    topic: "Prefix and Suffix Products",
    sampleInput: "nums = [1, 2, 3, 4]",
    sampleOutput: "[24, 12, 8, 6]",
    testCases: [
      { input: "nums = [1, 2, 3, 4]", expected: "[24, 12, 8, 6]" },
      { input: "nums = [-1, 1, 0, -3, 3]", expected: "[0, 0, 9, 0, 0]" },
    ],
  },
  {
    id: 12,
    text: "Validate a Binary Search Tree: Determine whether every node satisfies strict lower and upper bounds, including across entire subtrees.",
    level: "intermediate",
    topic: "Trees & Invariant Checking",
    sampleInput: "root = [5, 3, 7, 2, 4, 6, 8]",
    sampleOutput: "true",
    testCases: [
      { input: "root = [5, 3, 7, 2, 4, 6, 8]", expected: "true" },
      { input: "root = [5, 1, 6, null, null, 4, 7]", expected: "false" },
    ],
  },
  {
    id: 13,
    text: "Shortest Grid Path: Given a grid of open cells and blocked cells, return the shortest number of four-directional moves from start to finish, or -1 if unreachable.",
    level: "intermediate",
    topic: "Breadth-First Search",
    sampleInput: "grid = [[0,0,1],[1,0,0],[0,0,0]], start = [0,0], end = [2,2]",
    sampleOutput: "4",
    testCases: [
      { input: "grid = [[0,0,1],[1,0,0],[0,0,0]], start = [0,0], end = [2,2]", expected: "4" },
      { input: "grid = [[0,1],[1,0]], start = [0,0], end = [1,1]", expected: "-1" },
    ],
  },
  {
    id: 14,
    text: "Course Ordering: Given courses and prerequisite pairs, return a valid completion order or an empty result if the prerequisites contain a cycle.",
    level: "advanced",
    topic: "Topological Sorting & Cycle Detection",
    sampleInput: "courses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]",
    sampleOutput: "[0, 1, 2, 3]",
    testCases: [
      { input: "courses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]", expected: "valid topological order" },
      { input: "courses = 2, prerequisites = [[1,0],[0,1]]", expected: "[]" },
    ],
  },
  {
    id: 15,
    text: "Merge Overlapping Intervals: Merge all intervals that overlap or touch, and return the result sorted by start.",
    level: "advanced",
    topic: "Sorting & Interval Algorithms",
    sampleInput: "intervals = [[1,3],[2,6],[8,10],[10,12]]",
    sampleOutput: "[[1,6],[8,12]]",
    testCases: [
      { input: "intervals = [[1,3],[2,6],[8,10],[10,12]]", expected: "[[1,6],[8,12]]" },
      { input: "intervals = [[5,7]]", expected: "[[5,7]]" },
    ],
  },
  {
    id: 16,
    text: "Serialize and Deserialize a Binary Tree: Design a reversible representation that preserves node values and tree shape, including missing children.",
    level: "advanced",
    topic: "Trees & Serialization",
    sampleInput: "root = [1, 2, 3, null, null, 4, 5]",
    sampleOutput: "deserialize(serialize(root)) has the same tree structure",
    testCases: [
      { input: "root = [1, 2, 3, null, null, 4, 5]", expected: "same tree after round trip" },
      { input: "root = []", expected: "same empty tree after round trip" },
    ],
  },
  {
    id: 17,
    text: "Median of Two Sorted Arrays: Find the median of two sorted arrays in O(log(min(m,n))) time and explain the partition invariant.",
    level: "advanced",
    topic: "Binary Search & Partitioning",
    sampleInput: "a = [1, 3], b = [2]",
    sampleOutput: "2",
    testCases: [
      { input: "a = [1, 3], b = [2]", expected: "2" },
      { input: "a = [1, 2], b = [3, 4]", expected: "2.5" },
    ],
  },
  {
    id: 18,
    text: "Word Break with Reconstruction: Determine whether a string can be segmented using a dictionary and return one valid segmentation when possible.",
    level: "advanced",
    topic: "Dynamic Programming & Reconstruction",
    sampleInput: 'text = "interviewprep", words = ["interview", "prep"]',
    sampleOutput: '["interview", "prep"]',
    testCases: [
      { input: 'text = "interviewprep", words = ["interview", "prep"]', expected: '["interview", "prep"]' },
      { input: 'text = "catsandog", words = ["cats", "dog", "sand", "and", "cat"]', expected: "[]" },
    ],
  },
  {
    id: 19,
    text: "Concurrent Request Deduplication: Design an async utility that coalesces simultaneous requests with the same key, shares the result, and clears failed entries so callers can retry.",
    level: "advanced",
    topic: "Concurrency & Promise Coordination",
    sampleInput: "run('profile', loader) called by three callers before loader resolves",
    sampleOutput: "loader runs once and all callers receive the same result",
    testCases: [
      { input: "three simultaneous calls with key 'profile'", expected: "one loader invocation; three equal results" },
      { input: "first call rejects; next call retries", expected: "rejected entry is cleared and loader runs again" },
    ],
  },
  {
    id: 20,
    text: "Rate Limiter with a Sliding Window: Implement a per-key request limit over a rolling time window and explain how you would bound memory use.",
    level: "advanced",
    topic: "Data Structures & API Reliability",
    sampleInput: "limit = 3 requests per 10 seconds for one client",
    sampleOutput: "fourth request in the window is rejected",
    testCases: [
      { input: "three requests inside the window", expected: "all three are allowed" },
      { input: "fourth request inside the same window", expected: "rejected until an older request expires" },
    ],
  },
];

function getLevelForPosition(index, total) {
  if (total === 10) {
    if (index < 3) return "beginner";
    if (index < 6) return "intermediate";
    return "advanced";
  }
  if (index < Math.ceil(total / 3)) return "beginner";
  if (index < Math.ceil((total * 2) / 3)) return "intermediate";
  return "advanced";
}

function getFallbackQuestions(domainId, count = 10, interviewType = "technical", domainTitle = "") {
  const { resolveDomain } = require("./domains");
  const resolved = resolveDomain(domainId);
  const label = domainTitle || resolved?.title || "Software Engineering";
  const topics = resolved?.topics || [
    "Core Fundamentals",
    "Architecture & Design",
    "Debugging & Problem Solving",
    "Testing & Reliability",
    "Performance & Security",
    "Real-World Scenarios",
  ];

  if (interviewType === "coding") {
    return CODING_PROBLEMS.slice(0, Math.min(count, CODING_PROBLEMS.length)).map(
      (item, idx) => ({
        ...item,
        id: idx + 1,
        domain: label,
        expectedConcepts: [item.topic, "Time & Space Complexity", "Edge Cases"],
        referenceAnswer: `Provide a clean algorithm for ${item.topic} handling all listed edge cases with optimal time and space complexity.`,
        evaluationCriteria:
          "Assess algorithmic correctness, complexity trade-offs, edge-case handling, and code clarity.",
        source: "fallback_bank",
      })
    );
  }

  const base =
    FALLBACK_QUESTIONS[domainId] ||
    FALLBACK_QUESTIONS[resolved?.id] ||
    [];

  // Domain-specific progressive templates to guarantee 10 distinct domain-relevant questions
  const domainTemplates = [
    {
      text: `Explain the core fundamentals of ${topics[0] || label} and why they matter in day-to-day ${label} work.`,
      level: "beginner",
      topic: topics[0] || label,
      expectedConcepts: [topics[0] || label, "core terminology", "basic usage"],
      referenceAnswer: `A strong answer clearly defines ${topics[0] || label}, explains its core building blocks, and gives a concrete example of how a ${label} applies it in production.`,
    },
    {
      text: `What are the most common mistakes beginners make with ${topics[1] || label}, and how do you avoid them?`,
      level: "beginner",
      topic: topics[1] || label,
      expectedConcepts: [topics[1] || label, "pitfalls", "best practices"],
      referenceAnswer: `A thorough answer identifies 2–3 concrete pitfalls in ${topics[1] || label} and explains actionable safeguards or conventions to prevent them.`,
    },
    {
      text: `Compare two key approaches or tools commonly used in ${topics[2] || label}. When would you choose one over the other?`,
      level: "beginner",
      topic: topics[2] || label,
      expectedConcepts: ["trade-offs", "selection criteria", topics[2] || label],
      referenceAnswer: `Explain the strengths, limitations, and decision criteria between primary tools/patterns in ${topics[2] || label} with a realistic use case.`,
    },
    {
      text: `Walk through how you structure, test, and maintain code or workflows involving ${topics[3] || label}.`,
      level: "intermediate",
      topic: topics[3] || label,
      expectedConcepts: ["maintainability", "testing", topics[3] || label],
      referenceAnswer: `Describe modular design, automated verification, error handling, and operational practices for ${topics[3] || label}.`,
    },
    {
      text: `How do you optimize performance and reliability when working with ${topics[4] || label} under increasing workload?`,
      level: "intermediate",
      topic: topics[4] || label,
      expectedConcepts: ["profiling", "bottlenecks", "reliability", topics[4] || label],
      referenceAnswer: `Discuss measuring before optimizing, identifying bottlenecks, caching/batching or resource management, and monitoring regressions in ${topics[4] || label}.`,
    },
    {
      text: `Describe security, data-integrity, or compliance practices every ${label} must enforce around ${topics[5] || label}.`,
      level: "intermediate",
      topic: topics[5] || label,
      expectedConcepts: ["validation", "least privilege", "auditability"],
      referenceAnswer: `Cover input validation, access control, safe error handling, secret hygiene, and verification checks relevant to ${topics[5] || label}.`,
    },
    {
      text: `At an advanced level, how would you architect a resilient, scalable system centered on ${topics[0] || label} and ${topics[3] || label}?`,
      level: "advanced",
      topic: topics[0] || label,
      expectedConcepts: ["scalability", "fault tolerance", "trade-offs", "observability"],
      referenceAnswer: `Present component boundaries, failure modes, scaling bottlenecks, observability metrics, and clear engineering trade-offs.`,
    },
    {
      text: `Explain an advanced debugging or root-cause analysis methodology you would use when a critical ${label} workflow fails intermittently in production.`,
      level: "advanced",
      topic: topics[4] || label,
      expectedConcepts: ["reproduction", "logs & metrics", "isolation", "postmortem"],
      referenceAnswer: `Outline hypothesis-driven triage using logs, metrics, recent deploys, safe mitigation/rollback, root cause verification, and preventive tests.`,
    },
    {
      text: `Practical Scenario: A high-priority stakeholder reports a sudden regression in a ${label} deliverable right before release. Walk through your step-by-step response.`,
      level: "advanced",
      topic: topics[5] || "Real-World Scenarios",
      expectedConcepts: ["impact triage", "communication", "rollback or hotfix", "verification"],
      referenceAnswer: `Demonstrate structured triage: assess blast radius, communicate clearly with stakeholders, contain/fix safely, verify with targeted tests, and document lessons learned.`,
    },
    {
      text: `Project Problem-Solving: Describe a challenging real-world ${label} problem you solved (or would solve) involving ${topics[2] || label}. What constraints existed and why did you pick your final design?`,
      level: "advanced",
      topic: topics[2] || "Real-World Scenarios",
      expectedConcepts: ["requirements", "constraints", "alternatives considered", "measurable outcome"],
      referenceAnswer: `Clearly state the problem context, technical constraints, alternatives evaluated, implementation decisions, and measurable outcome.`,
    },
    {
      text: `How would you design a test strategy for a high-risk ${topics[0] || label} change, from fast unit checks through production validation?`,
      level: "intermediate",
      topic: topics[0] || "Testing & Reliability",
      expectedConcepts: ["test pyramid", "regression coverage", "safe rollout"],
    },
    {
      text: `A dependency used by ${label} is failing intermittently. How would you contain the impact, diagnose the cause, and recover safely?`,
      level: "intermediate",
      topic: topics[3] || "Reliability & Operations",
      expectedConcepts: ["timeouts", "bounded retries", "circuit breaking", "observability"],
    },
    {
      text: `Explain how you would evolve a ${label} data format or API without breaking older clients or stored records.`,
      level: "advanced",
      topic: topics[1] || "Compatibility & System Design",
      expectedConcepts: ["versioning", "backward compatibility", "migration plan"],
    },
    {
      text: `How would you measure whether a ${label} performance improvement is real, user-visible, and safe to keep?`,
      level: "intermediate",
      topic: topics[4] || "Performance & Measurement",
      expectedConcepts: ["baseline", "representative metrics", "regression monitoring"],
    },
    {
      text: `Describe how you would review a technically correct ${label} solution for accessibility, privacy, and operational risks before release.`,
      level: "advanced",
      topic: topics[5] || "Quality & Responsible Engineering",
      expectedConcepts: ["accessibility", "privacy", "operational readiness"],
    },
    {
      text: `Two reasonable ${label} designs have different cost, complexity, and reliability trade-offs. How would you decide and explain the decision to stakeholders?`,
      level: "advanced",
      topic: topics[2] || "Engineering Trade-offs",
      expectedConcepts: ["decision criteria", "measurable constraints", "communication"],
    },
    {
      text: `How would you investigate and safely correct a data-quality issue that has affected multiple ${label} workflows?`,
      level: "advanced",
      topic: topics[3] || "Data Integrity & Recovery",
      expectedConcepts: ["scope assessment", "reconciliation", "prevention"],
    },
  ];

  const seen = new Set();
  const combined = [];
  for (const item of [...base, ...domainTemplates]) {
    if (seen.has(item.text)) continue;
    seen.add(item.text);
    combined.push(item);
    if (combined.length >= count) break;
  }

  return combined.map((item, idx) => ({
    id: idx + 1,
    text: item.text,
    domain: label,
    level: item.level || getLevelForPosition(idx, count),
    topic: item.topic || topics[idx % topics.length] || label,
    expectedConcepts: item.expectedConcepts || [item.topic || label, "Practical understanding", "Trade-offs"],
    referenceAnswer:
      item.referenceAnswer ||
      `A complete answer explains ${item.topic || label} clearly, covers key technical mechanisms, and illustrates them with a practical ${label} example.`,
    evaluationCriteria:
      item.evaluationCriteria ||
      "Evaluate semantic understanding (50%), technical accuracy (20%), completeness (15%), clarity (10%), and practical application (5%).",
    source: "fallback_bank",
  }));
}

module.exports = {
  FALLBACK_QUESTIONS,
  CODING_PROBLEMS,
  getFallbackQuestions,
};

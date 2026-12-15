const { DOMAINS } = require("./domains");

const CORE_LABS = [
  {
    id: "programming-lab",
    labType: "programming",
    title: "Programming Lab: Safe Aggregation & Edge-Case Guard",
    objective: "Implement a pure aggregation function in JavaScript that handles empty arrays, non-numeric entries, and negative numbers safely.",
    difficulty: "beginner",
    prerequisites: "Basic variables, loops/array methods, and function return values.",
    tools: ["Browser Web Worker Sandbox", "JavaScript ES2024", "Node.js 20+ (optional local)"],
    setup: "Use the isolated Browser Web Worker runner (network APIs disabled, 1000ms timeout) or paste into a local `lab.js` file.",
    instructions: [
      "Read the starter signature `sumValidScores(scores)`.",
      "Filter out non-finite numbers (`typeof n === 'number' && Number.isFinite(n)`).",
      "Ignore negative scores and return `0` when the array is empty.",
      "Run in the Browser Web Worker and verify the expected output.",
    ],
    practicalTasks: [
      "Write `sumValidScores([10, -5, 'bad', 25, null, 15])` returning `50`.",
      "Verify `sumValidScores([])` returns `0` without throwing.",
    ],
    expectedResult: "Console prints `50` and `0` cleanly with zero exceptions.",
    validation: {
      requiredConcepts: ["function", "return", "filter", "isfinite"],
      hints: [
        "Use `Number.isFinite(x)` to reject `NaN`, `Infinity`, strings, and `null`.",
        "Always return `0` for an empty input array.",
      ],
    },
    commonMistakes: [
      "Using `typeof x === 'number'` alone, which lets `NaN` pass through and corrupt the sum.",
      "Mutating the caller's input array instead of returning a new result.",
    ],
    troubleshooting: [
      { symptom: "Result is `NaN`", fix: "Check `Number.isFinite(item)` before adding to the running total." },
      { symptom: "Timeout after 1000ms", fix: "Check `for` loop increment conditions so the loop terminates." },
    ],
    challengeTask: "Extend `sumValidScores` to also return `{ total, count, average }` in a single pass with O(n) time and O(1) extra space.",
    finalAssessment: {
      question: "Why is `Number.isFinite(x)` safer than `typeof x === 'number'` when validating numeric inputs?",
      options: [
        "It rejects `NaN` and `Infinity` in addition to non-numbers",
        "It converts strings to numbers automatically",
        "It mutates arrays in place",
      ],
      answerIndex: 0,
    },
  },
  {
    id: "web-dev-lab",
    labType: "web-development",
    title: "Web Development Lab: Semantic Accessible Form & Responsive Grid",
    objective: "Build a keyboard-accessible form with explicit `<label>` associations, `aria-live` error feedback, and a responsive CSS Grid layout.",
    difficulty: "beginner",
    prerequisites: "HTML5 basic tags and CSS Box Model fundamentals.",
    tools: ["HTML5", "CSS3 Grid", "Browser DevTools Accessibility Inspector"],
    setup: "Open a local `index.html` or draft the markup/CSS directly in the lab submission box.",
    instructions: [
      "Create a `<main>` landmark containing a `<form>` with `<label for=\"email\">` and `<input id=\"email\" type=\"email\" required />`.",
      "Add a `<button type=\"submit\">` (never a clickable `<div>`).",
      "Add `<p role=\"alert\" aria-live=\"polite\">` for accessible validation messages.",
      "Apply `display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));` for responsive cards.",
    ],
    practicalTasks: [
      "Write semantic HTML for an accessible registration form.",
      "Add CSS `:focus-visible` ring styling and responsive grid rules.",
    ],
    expectedResult: "Form fields are navigable via Tab/Shift+Tab, screen readers announce labels and alerts, and cards wrap cleanly at 320px–1440px.",
    validation: {
      requiredConcepts: ["label", "input", "button", "grid", "focus"],
      hints: [
        "Pair `<label for=\"...\">` with a matching `id` on `<input>`.",
        "Use `:focus-visible` so keyboard users see focus clearly.",
      ],
    },
    commonMistakes: [
      "Using placeholder text instead of a `<label>`, which disappears when typing.",
      "Setting `outline: none` without a visible `:focus-visible` replacement.",
    ],
    troubleshooting: [
      { symptom: "Horizontal scroll on 375px mobile", fix: "Use `minmax(240px, 1fr)` and `max-width: 100%` on media/pre blocks." },
      { symptom: "Enter key doesn't submit", fix: "Replace `<div onClick>` with `<button type=\"submit\">` inside `<form>`." },
    ],
    challengeTask: "Add `@media (prefers-reduced-motion: reduce)` and verify contrast ratio >= 4.5:1 for all text and buttons.",
    finalAssessment: {
      question: "Which HTML element provides native keyboard activation and button semantics without extra ARIA?",
      options: ["<div class='btn'>", "<button type='button'>", "<span>"],
      answerIndex: 1,
    },
  },
  {
    id: "database-ops-lab",
    labType: "database-operations",
    title: "Database Operations Lab: Indexed Queries & Atomic Transactions",
    objective: "Eliminate a full table scan using a composite B-tree index and implement a safe atomic SQL transaction.",
    difficulty: "intermediate",
    prerequisites: "Basic `SELECT`, `WHERE`, and `JOIN` SQL syntax.",
    tools: ["PostgreSQL 17 / ANSI SQL", "EXPLAIN ANALYZE"],
    setup: "Draft your DDL/DML SQL statements in the submission box (never runs unvalidated DDL on production).",
    instructions: [
      "Write a `CREATE INDEX` statement on `interviews (user_id, created_at DESC)` to match user history queries.",
      "Write a `SELECT ... WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20` query using keyset/limit efficiency.",
      "Wrap a two-step balance or quota update inside `BEGIN; ... COMMIT;` with a `>= 0` guard.",
    ],
    practicalTasks: [
      "Create the composite index covering filter + sort order.",
      "Write an atomic `BEGIN; UPDATE ...; COMMIT;` block that prevents negative balances.",
    ],
    expectedResult: "`EXPLAIN ANALYZE` switches from `Seq Scan` to `Index Scan`, and concurrent updates cannot overdraft.",
    validation: {
      requiredConcepts: ["create index", "begin", "commit", "where", "order by"],
      hints: [
        "Put the equality column (`user_id`) first and the sort column (`created_at DESC`) second in the composite index.",
        "Include `AND balance >= amount` inside the `UPDATE` predicate.",
      ],
    },
    commonMistakes: [
      "Indexing `(created_at, user_id)` in the wrong column order for `WHERE user_id = ? ORDER BY created_at DESC`.",
      "Forgetting `BEGIN`/`COMMIT` around multi-row updates.",
    ],
    troubleshooting: [
      { symptom: "Query still uses Seq Scan", fix: "Check if a function like `LOWER(col)` wraps the indexed column or if the table has only a few rows." },
      { symptom: "Deadlock between concurrent transactions", fix: "Acquire row locks in a consistent primary-key order." },
    ],
    challengeTask: "Rewrite an `OFFSET 50000` query into cursor/keyset pagination using `(created_at, id) < ($1, $2)`.",
    finalAssessment: {
      question: "In a composite B-tree index for `WHERE user_id = $1 ORDER BY created_at DESC`, which column should come first?",
      options: ["created_at", "user_id", "id"],
      answerIndex: 1,
    },
  },
  {
    id: "api-dev-lab",
    labType: "api-development",
    title: "API Development Lab: Validated & Idempotent REST Endpoint",
    objective: "Design an Express REST handler that validates input schemas, enforces ownership, and handles idempotency cleanly.",
    difficulty: "intermediate",
    prerequisites: "HTTP methods, status codes (`200`, `201`, `400`, `401`, `403`, `409`), and JSON.",
    tools: ["Node.js", "Express", "JSON Schema / Validation"],
    setup: "Review the API contract and write your Express route handler logic in the submission box.",
    instructions: [
      "Validate `req.body` fields early and return `400` with a structured `{ success: false, code, message }` payload on invalid input.",
      "Require `req.user.id` from `authMiddleware` (never trust `req.body.userId`).",
      "Handle duplicate submissions with `409` or an idempotency key check.",
      "Wrap async DB calls in `try/catch` and return `201` on creation.",
    ],
    practicalTasks: [
      "Write a `POST /api/notes` handler with validation, ownership binding (`userId: req.user.id`), and error handling.",
      "Return `409 DUPLICATE` when a unique key already exists.",
    ],
    expectedResult: "Valid payloads return `201`, invalid payloads return `400`, duplicates return `409`, and cross-user tampering is impossible.",
    validation: {
      requiredConcepts: ["req.user", "status(400)", "try", "catch", "201"],
      hints: [
        "Always bind `userId: req.user.id` server-side rather than reading `req.body.userId`.",
        "Return structured JSON errors with explicit HTTP status codes.",
      ],
    },
    commonMistakes: [
      "Reading `req.body.userId` directly, creating an IDOR vulnerability.",
      "Swallowing errors inside `catch` and returning `200` with fake success.",
    ],
    troubleshooting: [
      { symptom: "UnhandledPromiseRejection in Express 4", fix: "Ensure every `async` route wraps `await` in `try/catch` and forwards or handles errors." },
      { symptom: "Duplicate records created on retry", fix: "Enforce a compound unique index and catch duplicate-key error code `11000` -> `409`." },
    ],
    challengeTask: "Add `Idempotency-Key` header support with a 24-hour TTL store for safe payment/submission retries.",
    finalAssessment: {
      question: "Where should an authenticated endpoint obtain the acting `userId` for record ownership?",
      options: ["From `req.body.userId`", "From verified `req.user.id` set by `authMiddleware`", "From a query string"],
      answerIndex: 1,
    },
  },
  {
    id: "debugging-lab",
    labType: "debugging",
    title: "Debugging Lab: Stale Async State & Memory Leak Triage",
    objective: "Diagnose and fix an out-of-order async response race condition and an uncleaned event listener/timer leak.",
    difficulty: "upper-intermediate",
    prerequisites: "Promises, `async/await`, and React `useEffect` or Node event lifecycles.",
    tools: ["Chrome DevTools", "AbortController", "Unit Tests"],
    setup: "Inspect the buggy search-fetch pattern and submit the corrected cancellation/cleanup implementation.",
    instructions: [
      "Identify why typing 're' then 'react' can overwrite newer results if the first request resolves slower.",
      "Attach an `AbortController` to `fetch(url, { signal })`.",
      "Return a cleanup function (`() => controller.abort()`) from `useEffect` (or guard with an `active` flag).",
      "Ignore `AbortError` in `catch` so cancelled requests do not flash error banners.",
    ],
    practicalTasks: [
      "Write a `useEffect` or async loader with `AbortController` cleanup.",
      "Ensure `AbortError` does not overwrite UI error state.",
    ],
    expectedResult: "Rapidly changing queries never show stale results, and unmounting mid-request leaves zero state-update warnings.",
    validation: {
      requiredConcepts: ["abortcontroller", "signal", "abort", "cleanup"],
      hints: [
        "Create `const controller = new AbortController();` inside the effect and call `controller.abort()` in the return cleanup.",
        "Check `if (err.name === 'AbortError') return;` in `catch`.",
      ],
    },
    commonMistakes: [
      "Treating `AbortError` as a network failure and displaying an error alert to the user.",
      "Forgetting to pass `signal` to `fetch()`.",
    ],
    troubleshooting: [
      { symptom: "Old search results flash after newer results", fix: "Abort the previous `AbortController` or ignore responses when `!active`." },
      { symptom: "Timer keeps firing after unmount", fix: "Store the timer ID and call `clearTimeout`/`clearInterval` in the cleanup return." },
    ],
    challengeTask: "Combine a 250ms debounce timer with `AbortController` so rapid typing neither spams the API nor races.",
    finalAssessment: {
      question: "How do you prevent an earlier slow `fetch` response from overwriting a newer search result?",
      options: [
        "Use `AbortController` (or a cancellation flag) in effect cleanup",
        "Increase the timeout to 60 seconds",
        "Disable `catch` blocks",
      ],
      answerIndex: 0,
    },
  },
  {
    id: "security-edu-lab",
    labType: "security",
    title: "Security Education Lab: NoSQL Injection, XSS & RBAC Hardening",
    objective: "Patch three realistic vulnerabilities: NoSQL `$ne` operator injection, mass-assignment role escalation, and unsafe HTML rendering.",
    difficulty: "upper-intermediate",
    prerequisites: "Express middleware, MongoDB/Mongoose queries, and JWT authentication.",
    tools: ["OWASP Top 10 Checklist", "Express", "Mongoose"],
    setup: "Review the vulnerable snippets in the instructions and submit hardened server/client code.",
    instructions: [
      "Cast/validate `req.body.email` as `typeof email === 'string'` before querying `User.findOne({ email })` so `{ $ne: '' }` objects are rejected.",
      "Whitelist explicit editable fields in `PATCH /api/profile` so `req.body.role` or `tokenVersion` can never be mass-assigned.",
      "Enforce `requireRole('admin')` on server routes—never rely on hiding frontend links alone.",
    ],
    practicalTasks: [
      "Write a strict type-checked login lookup rejecting non-string `email`/`password`.",
      "Write an explicit field whitelist for profile updates blocking `role` assignment.",
    ],
    expectedResult: "Operator-injection payloads return `400`, privilege escalation attempts leave `role` unchanged, and non-admins receive `403`.",
    validation: {
      requiredConcepts: ["typeof", "string", "role", "403", "whitelist"],
      hints: [
        "Check `if (typeof email !== 'string') return res.status(400)...` before touching Mongoose.",
        "Assign only `name`, `bio`, `targetRole` explicitly instead of `Object.assign(user, req.body)`.",
      ],
    },
    commonMistakes: [
      "Passing `req.body` directly into `Model.findOne(req.body)` or `Model.findByIdAndUpdate(id, req.body)`.",
      "Hiding the Admin button in React without enforcing `requireRole('admin')` on Express routes.",
    ],
    troubleshooting: [
      { symptom: "Test sends `{ email: { $gt: '' } }` and gets 500", fix: "Validate primitive string types before database queries and return `400`." },
      { symptom: "Student can call `/api/admin/users` via curl", fix: "Attach `router.use(authMiddleware, requireRole('admin'))` at router level." },
    ],
    challengeTask: "Add `tokenVersion` revocation on logout and password change so stolen Bearer JWTs are immediately rejected with `401`.",
    finalAssessment: {
      question: "Why is hiding an Admin link in the frontend insufficient for authorization?",
      options: [
        "Attackers can call backend API endpoints directly with curl or fetch",
        "CSS hides the backend code",
        "Browsers block all POST requests automatically",
      ],
      answerIndex: 0,
    },
  },
  {
    id: "ai-dev-lab",
    labType: "ai-development",
    title: "AI Development Lab: Prompt Injection Guard, JSON Parsing & Fallback",
    objective: "Build a resilient LLM wrapper that sanitizes untrusted user answers, extracts fenced JSON safely, and falls back deterministically on provider failure.",
    difficulty: "advanced",
    prerequisites: "Async/await, JSON parsing, and prompt engineering fundamentals.",
    tools: ["Gemini / Groq / OpenRouter", "JSON Extractor", "Unit Tests"],
    setup: "Implement the sanitization + safe JSON extraction + fallback wrapper in the submission box.",
    instructions: [
      "Strip null bytes, cap length (e.g. 4000 chars), and wrap user text in explicit untrusted-data delimiters.",
      "Extract JSON cleanly even if the model wraps it in ```` ```json ... ``` ```` markdown fences.",
      "Classify `401` (invalid key) as non-retryable and `429`/`503`/timeout as retryable.",
      "Fall back cleanly or return a `503` structured error—never fabricate a fake AI score.",
    ],
    practicalTasks: [
      "Write `extractJsonPayload(rawText)` handling markdown code fences and embedded `{...}`.",
      "Write `sanitizePromptInput(text, maxLen)` stripping control characters and bounding length.",
    ],
    expectedResult: "Injection text cannot override system instructions, fenced JSON parses reliably, and provider timeouts fail fast.",
    validation: {
      requiredConcepts: ["json.parse", "try", "catch", "sanitize", "slice"],
      hints: [
        "Match optional ```` ```json ... ``` ```` fences or locate the first `{` and last `}` before `JSON.parse`.",
        "Trim and `.slice(0, maxLen)` untrusted input.",
      ],
    },
    commonMistakes: [
      "Calling `JSON.parse(llmText)` directly, crashing whenever an LLM includes ```json fences.",
      "Retrying `401 Unauthorized` 4 times instead of failing fast.",
    ],
    troubleshooting: [
      { symptom: "Unexpected token `` ` `` in JSON.parse", fix: "Strip leading/trailing markdown code fences before parsing." },
      { symptom: "Requests hang for 60s on dead provider", fix: "Attach `AbortSignal.timeout(ms)` per provider call." },
    ],
    challengeTask: "Add a schema validator verifying `score` is clamped to `0..100` and `feedback` is a non-empty string before returning to the client.",
    finalAssessment: {
      question: "What should your AI service do when an LLM returns JSON wrapped in ```json ... ``` markdown fences?",
      options: [
        "Crash with a 500 error",
        "Strip the markdown fences / extract the JSON block and validate the parsed schema",
        "Return a hardcoded 100% score",
      ],
      answerIndex: 1,
    },
  },
  {
    id: "data-analysis-lab",
    labType: "data-analysis",
    title: "Data Analysis Lab: Funnel Metrics, Cleaning & Missing-Data Handling",
    objective: "Clean noisy event records, avoid divide-by-zero errors in conversion rates, and handle missing values transparently.",
    difficulty: "intermediate",
    prerequisites: "Basic SQL/Pandas or JavaScript array aggregations and descriptive statistics.",
    tools: ["SQL / Python Pandas / Excel Formulas", "CSV Sample Dataset"],
    setup: "Use the sample funnel counts (`visited=1200, started=480, completed=360`) and write clean metric logic.",
    instructions: [
      "Deduplicate repeated user events before computing conversion percentages.",
      "Guard denominators (`total > 0 ? (part / total) * 100 : 0`) so empty cohorts never produce `NaN` or `Infinity`.",
      "Report sample size (`n`) alongside percentages so small cohorts (`n=2`) aren't misread as statistically reliable.",
    ],
    practicalTasks: [
      "Compute `startRate` and `completionRate` with zero-division guards.",
      "Handle missing/null numeric cells without substituting `0` silently into averages.",
    ],
    expectedResult: "Conversion rates compute cleanly (`40.0%` start, `75.0%` completion) and empty cohorts return `0%` with `n=0`.",
    validation: {
      requiredConcepts: ["null", "length", "100", "filter", "reduce"],
      hints: [
        "Filter out `null`/`NaN` before dividing by the count of valid observations.",
        "Always check `denominator === 0` before dividing.",
      ],
    },
    commonMistakes: [
      "Replacing missing survey scores with `0`, artificially dragging down the mean.",
      "Reporting `100%` conversion on `n = 1` without showing sample size.",
    ],
    troubleshooting: [
      { symptom: "Average is lower than expected", fix: "Check whether `NULL`/`NA` values were coerced to `0` before `AVG()`." },
      { symptom: "NaN in dashboard KPI card", fix: "Guard `denominator > 0` before division." },
    ],
    challengeTask: "Compute median and p95 latency in addition to mean so skewed outliers do not distort your summary.",
    finalAssessment: {
      question: "Why should missing (`NULL`/`NA`) values NOT be silently replaced with `0` before computing an average?",
      options: [
        "It biases the mean downward by treating unknown values as zero",
        "Databases cannot store zero",
        "It makes queries run slower",
      ],
      answerIndex: 0,
    },
  },
  {
    id: "system-design-lab",
    labType: "system-design",
    title: "System Design Lab: Rate Limiter, Caching & Queue Backpressure",
    objective: "Design a token-bucket or sliding-window rate limiter, cache-aside strategy, and bounded queue backpressure plan.",
    difficulty: "advanced",
    prerequisites: "HTTP APIs, Redis/in-memory caching concepts, and latency/throughput basics.",
    tools: ["Architecture Diagram", "Token Bucket / Sliding Window", "Cache-Aside Pattern"],
    setup: "Draft your design specification and pseudocode/config for a 10,000 req/min API gateway.",
    instructions: [
      "Choose a rate-limiting algorithm (Token Bucket or Sliding Window) and specify `429 Too Many Requests` + `Retry-After` header.",
      "Implement Cache-Aside (`check cache -> on miss query DB -> set with TTL -> return`) with a jittered TTL to avoid cache stampedes.",
      "Bound background job queues and apply dead-letter queues (DLQ) for poison messages.",
    ],
    practicalTasks: [
      "Write pseudocode or Node/Redis logic for a per-user sliding-window rate limiter.",
      "Document cache invalidation and stampede protection for hot reads.",
    ],
    expectedResult: "Burst traffic above limit receives `429` with `Retry-After`, hot reads hit cache >90%, and DB stays protected.",
    validation: {
      requiredConcepts: ["429", "retry-after", "ttl", "cache", "queue"],
      hints: [
        "Always include `Retry-After` seconds on `429` responses.",
        "Add random jitter to cache TTLs so thousands of keys do not expire simultaneously.",
      ],
    },
    commonMistakes: [
      "Caching forever without a TTL or invalidation strategy, serving stale data indefinitely.",
      "Allowing unbounded in-memory queues that crash the process with OOM under traffic spikes.",
    ],
    troubleshooting: [
      { symptom: "Database spikes every 5 minutes (thundering herd)", fix: "Add TTL jitter and single-flight/mutex coalescing on cache misses." },
      { symptom: "Poison job crashes worker repeatedly", fix: "Cap max retries with exponential backoff and move failed jobs to a Dead-Letter Queue (DLQ)." },
    ],
    challengeTask: "Explain how you would shard rate-limit counters across 4 stateless API nodes using Redis atomic `INCR` + `EXPIRE` (or Lua).",
    finalAssessment: {
      question: "What does adding random jitter to cache TTLs prevent?",
      options: [
        "Cache stampede / thundering herd when many keys expire at the exact same second",
        "SQL syntax errors",
        "TLS certificate expiration",
      ],
      answerIndex: 0,
    },
  },
];

function buildDomainLab(domain) {
  const topics = Array.isArray(domain.topics) ? domain.topics : [domain.title];
  const focusTools = String(domain.focus || domain.title)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
  const primaryTool = focusTools[0] || domain.title;

  return {
    id: `domain-lab-${domain.id}`,
    domainId: domain.id,
    labType: "domain-practice",
    title: `${domain.title} Lab: ${topics[2] || topics[0]}`,
    objective: `Apply ${primaryTool} and ${domain.title} best practices to build, validate, and troubleshoot a real "${topics[2] || topics[0]}" deliverable.`,
    difficulty: "intermediate",
    prerequisites: `Complete Beginner & Elementary modules for ${domain.title} (${topics[0]}, ${topics[1] || topics[0]}).`,
    tools: focusTools.length > 0 ? focusTools : [domain.title],
    setup: `Review the ${domain.title} checklist (${domain.focus}) and draft your verifiable implementation plan or snippet below.`,
    instructions: [
      `Define clear inputs and expected outputs for "${topics[2] || topics[0]}" in ${domain.title}.`,
      `Implement the core workflow using ${primaryTool} with explicit validation for invalid/empty inputs.`,
      `Document one failure mode from "${topics[3] || topics[0]}" and how you verify it.`,
      `Submit your solution and answer the final assessment check below.`,
    ],
    practicalTasks: [
      `Build or outline a working "${topics[2] || topics[0]}" artifact using ${primaryTool}.`,
      `Add at least one edge-case check and one troubleshooting verification step.`,
    ],
    expectedResult: `A verifiable ${domain.title} solution covering happy-path execution, edge-case validation, and clear diagnostics.`,
    validation: {
      requiredConcepts: [
        primaryTool.toLowerCase().split(/\s+/)[0],
        "verify",
        "edge",
      ],
      hints: [
        `Reference ${primaryTool} explicitly and show how you verify edge cases.`,
        `Explain what happens when invalid or unexpected input arrives.`,
      ],
    },
    commonMistakes: [
      `Skipping boundary validation or ignoring failure modes in ${topics[3] || domain.title}.`,
      `Treating happy-path execution as proof of production readiness.`,
    ],
    troubleshooting: [
      { symptom: "Unexpected behavior on edge inputs", fix: `Validate inputs at entry before running ${primaryTool} logic.` },
      { symptom: "Unclear failure diagnostics", fix: `Log structured context and check ${topics[3] || "error handling"} paths.` },
    ],
    challengeTask: `Optimize your ${domain.title} lab solution for "${topics[4] || "scalability and reliability"}" and state one trade-off.`,
    finalAssessment: {
      question: `What makes a ${domain.title} lab solution production-ready for "${topics[2] || topics[0]}"?`,
      options: [
        "Happy-path implementation plus edge-case validation, diagnostics, and repeatable verification",
        "Hardcoding sample outputs without validation",
        "Skipping error handling",
      ],
      answerIndex: 0,
    },
  };
}

const DOMAIN_LABS = DOMAINS.map(buildDomainLab);
const PRACTICAL_LABS_CATALOG = [...CORE_LABS, ...DOMAIN_LABS];

function getPracticalLab(labId) {
  const key = String(labId || "").toLowerCase().trim();
  return PRACTICAL_LABS_CATALOG.find((l) => l.id === key) || null;
}

module.exports = {
  CORE_LABS,
  DOMAIN_LABS,
  PRACTICAL_LABS_CATALOG,
  getPracticalLab,
};

const EXECUTION_INSTRUCTIONS = {
  javascript: "Click 'Run in Browser' in the interactive sandbox below, or run `node lesson.js` locally in Node.js 20+.",
  python: "Run `python3 lesson.py` (Python 3.13) in your terminal, or use the AI Tutor in Explain-Only mode to trace execution.",
  typescript: "Compile and type-check with `npx tsc --noEmit lesson.ts`, then run via `npx tsx lesson.ts` (TypeScript 5.8).",
  java: "Save as `Main.java` and run `javac Main.java && java Main` using JDK 21 LTS.",
  c: "Compile with safety warnings and sanitizers: `gcc -std=c17 -Wall -Wextra -fsanitize=address lesson.c -o lesson && ./lesson`.",
  cpp: "Compile with C++23 and warnings: `g++ -std=c++23 -Wall -Wextra -fsanitize=address lesson.cpp -o lesson && ./lesson`.",
  csharp: "Run inside a .NET 9 console project with `dotnet run` (C# 13).",
  go: "Run `go run lesson.go` and verify concurrency safety with `go test -race ./...` (Go 1.24).",
  rust: "Create a Cargo project (`cargo new app`) and run `cargo run` or `cargo test` (Rust 1.85).",
  kotlin: "Compile with `kotlinc lesson.kt -include-runtime -d lesson.jar && java -jar lesson.jar` (Kotlin 2.1).",
  sql: "Execute in `psql` against PostgreSQL 17 or a local SQLite/PostgreSQL sandbox.",
  "html-css": "Open the HTML file in Chrome/Firefox and inspect layout/accessibility in DevTools.",
  bash: "Save with `chmod +x script.sh`, lint with `shellcheck script.sh`, and run `bash script.sh` (Bash 5.2).",
  php: "Run `php lesson.php` in your terminal using PHP 8.4 CLI.",
  ruby: "Run `ruby lesson.rb` (or `ruby --yjit lesson.rb` for YJIT) using Ruby 3.4.",
  swift: "Run `swift lesson.swift` in your terminal or Xcode Playground (Swift 6.0).",
  dart: "Run `dart run lesson.dart` or `dart analyze` using Dart 3.7 SDK.",
  r: "Run `Rscript lesson.R` in your terminal or execute line-by-line in RStudio (R 4.4).",
};

const LEVEL_DEPTH_NOTES = {
  "absolute-beginner": {
    detailFocus: "Starts from zero prior experience: focuses on exact syntax rules, how the runtime reads each line top-to-bottom, and avoiding early typos.",
    debugHint: "Check spelling, quotes, brackets/indentation, and variable initialization before anything else.",
  },
  beginner: {
    detailFocus: "Builds core fluency with types, functions, and everyday data containers while introducing defensive checks for empty or null inputs.",
    debugHint: "Verify input types and boundary conditions (0, empty string, null/undefined) when output looks unexpected.",
  },
  elementary: {
    detailFocus: "Connects control flow with structured collections and state transformations so multi-step logic stays readable and modular.",
    debugHint: "Trace loop bounds, branch conditions, and collection mutations step by step.",
  },
  intermediate: {
    detailFocus: "Applies idiomatic standard-library patterns, error propagation, and clean abstractions to realistic engineering tasks.",
    debugHint: "Inspect error paths, unhandled rejections/exceptions, and off-by-one or state-leakage bugs.",
  },
  "upper-intermediate": {
    detailFocus: "Targets subtle production failure modes—concurrency hazards, resource leaks, invalidation bugs, and defensive boundary checks.",
    debugHint: "Reproduce with a minimal failing test case, isolate shared state or async ordering, and verify with tooling/sanitizers.",
  },
  advanced: {
    detailFocus: "Examines memory layout, concurrency primitives, zero-copy/lazy evaluation, and architectural trade-offs under load.",
    debugHint: "Measure latency/allocations before optimizing and verify thread/async safety under concurrent stress.",
  },
  expert: {
    detailFocus: "Synthesizes production reliability, profiling, security boundaries, and clear trade-off articulation for senior technical interviews.",
    debugHint: "Audit failure recovery, backpressure, observability, and invariants across module boundaries.",
  },
};

const DEFAULT_TERMINOLOGY_BY_LEVEL = {
  "absolute-beginner": [
    { term: "Syntax", definition: "The exact grammar rules a language requires so code can be parsed and executed." },
    { term: "Variable", definition: "A named storage binding that holds a value in memory." },
  ],
  beginner: [
    { term: "Type Safety", definition: "Ensuring operations receive compatible data types to prevent unexpected runtime failures." },
    { term: "Function", definition: "A reusable block of code that accepts inputs and returns a result." },
  ],
  elementary: [
    { term: "Control Flow", definition: "Conditionals and loops that decide which instructions execute and in what order." },
    { term: "Collection", definition: "A data structure (list, array, map, set) that groups multiple values together." },
  ],
  intermediate: [
    { term: "Abstraction", definition: "Hiding low-level mechanics behind a clean, reusable interface." },
    { term: "Error Propagation", definition: "Forwarding failures cleanly to the caller instead of swallowing them silently." },
  ],
  "upper-intermediate": [
    { term: "Edge Case", definition: "An extreme or unusual input (empty, null, max size, malformed) that breaks naive code." },
    { term: "Defensive Programming", definition: "Validating assumptions at boundaries so defects fail fast and loudly." },
  ],
  advanced: [
    { term: "Concurrency", definition: "Structuring independent tasks to make progress concurrently without race conditions." },
    { term: "Complexity Trade-Off", definition: "Balancing CPU time, memory allocations, and code simplicity." },
  ],
  expert: [
    { term: "Production Invariant", definition: "A guarantee (such as idempotency or bounded memory) that must hold under failures and retries." },
    { term: "Profiling", definition: "Measuring real CPU, memory, and I/O bottlenecks before optimizing." },
  ],
};

function domainTitleSafe(name) {
  return String(name || "Software").trim();
}

function inferExpectedOutput(lang, lesson) {
  if (lesson.expectedOutput && String(lesson.expectedOutput).trim()) {
    return String(lesson.expectedOutput).trim();
  }
  return `Clean execution in ${lang.name} (${lang.stableVersion}) demonstrating "${lesson.title}" with zero syntax or runtime errors.`;
}

function enrichLanguageLesson(lang, lesson, idx, lessons, levelMetaMap) {
  const prevLesson = idx > 0 ? lessons[idx - 1] : null;
  const nextLesson = idx < lessons.length - 1 ? lessons[idx + 1] : null;
  const levelMeta = levelMetaMap.get(lesson.level) || { label: lesson.level, order: idx + 1 };
  const depth = LEVEL_DEPTH_NOTES[lesson.level] || LEVEL_DEPTH_NOTES.beginner;

  const prerequisites = prevLesson
    ? `Complete Level ${idx} (${levelMetaMap.get(prevLesson.level)?.label || prevLesson.level}: "${prevLesson.title}") or verify equivalent ${lang.name} basics.`
    : `None — designed from scratch for absolute beginners with zero prior ${lang.name} experience.`;

  const terminology =
    Array.isArray(lesson.terminology) && lesson.terminology.length > 0
      ? lesson.terminology
      : DEFAULT_TERMINOLOGY_BY_LEVEL[lesson.level] || DEFAULT_TERMINOLOGY_BY_LEVEL.beginner;

  const expectedOutput = inferExpectedOutput(lang, lesson);
  const executionInstructions =
    lesson.executionInstructions ||
    EXECUTION_INSTRUCTIONS[lang.id] ||
    `Run using the official ${lang.name} ${lang.stableVersion} toolchain.`;

  const practicalExamples = [
    {
      level: "basic",
      title: `Basic Example — Core Syntax: ${lesson.title}`,
      code: lesson.codeExample,
      explanation: lesson.lineByLine.join(" "),
      expectedOutput,
    },
    {
      level: "intermediate",
      title: `Intermediate Example — Applied Exercise Solution`,
      code: lesson.solution,
      explanation: `Applies ${lesson.title} to solve: ${lesson.exercisePrompt}`,
      expectedOutput: lesson.expectedOutput
        ? String(lesson.expectedOutput).trim()
        : `Completes the ${lesson.title} exercise cleanly in ${lang.name} (${lang.stableVersion}).`,
    },
    {
      level: "advanced",
      title: `Advanced Example — Modular & Scalable Pattern`,
      code: `// ${lang.name} (${lang.stableVersion}) modular pattern for ${lesson.title}\n${lesson.solution}`,
      explanation: `Structures ${lesson.title} for reuse, clear return contracts, and predictable behavior under higher load.`,
      expectedOutput: `Reusable ${lang.name} unit with explicit boundaries and zero hidden side effects.`,
    },
    {
      level: "real-world",
      title: `Real-World Example — Production Service Use Case`,
      code: `// Production application of ${lesson.title} in ${lang.name}\n// Used for input validation, API handlers, or data pipelines.`,
      explanation: `Demonstrates how ${domainTitleSafe(lang.name)} engineers apply ${lesson.title} in live services and automated test suites.`,
      expectedOutput: `Deterministic service behavior with clear diagnostics when inputs fail.`,
    },
    {
      level: "edge-case",
      title: `Edge-Case Example — Empty, Null & Boundary Inputs`,
      code: `// Edge-case guard for ${lesson.title} in ${lang.name}\n// Always verify empty collections, null/None/nil, and extreme values.`,
      explanation: `Prevents runtime crashes or silent corruption when callers pass empty arrays, missing keys, or boundary numbers.`,
      expectedOutput: `Graceful fallback or explicit validation error on malformed/empty input.`,
    },
  ];

  const debuggingExercise = lesson.debuggingExercise || {
    prompt: `Debugging Drill (${lang.name} — ${levelMeta.label}): A teammate's snippet for "${lesson.title}" fails on edge-case inputs or produces wrong output.`,
    buggyApproach: `Skipping validation, mutating shared state, or ignoring ${lang.name} rules covered in "${lesson.title}".`,
    diagnosisHint: `${depth.debugHint} Lesson hint: ${lesson.hint}`,
    fixSummary: `Apply the pattern in the Intermediate/Edge-Case examples and verify both normal and boundary inputs against ${lang.name} ${lang.stableVersion} rules.`,
  };

  const practiceProblems = [
    lesson.exercisePrompt,
    `Scenario Problem: Apply "${lesson.title}" in ${lang.name} to process a realistic dataset with at least one invalid/empty record.`,
    `Advanced Challenge: Refactor your "${lesson.title}" solution for clarity and O(n) or better time complexity, documenting one trade-off.`,
  ];

  const shortAnswerQuestion = {
    prompt: `In 1–3 sentences, explain how "${lesson.title}" works in ${lang.name}, one common mistake to avoid, and how you verify edge cases.`,
    expectedConcepts: [
      lang.name.toLowerCase(),
      ...lesson.title
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 4)
        .slice(0, 3),
      "edge",
      "verify",
    ],
    sampleAnswer: `${lesson.concept} In ${lang.name}, validate empty or invalid edge cases early and verify expected output with unit tests.`,
  };

  const miniProject =
    lesson.miniProject ||
    `Mini-Project (${levelMeta.label}): Build a small ${lang.name} utility applying "${lesson.title}" that takes 2 sample inputs, validates them, and outputs a formatted result.`;

  const learningObjectives = [
    `Explain ${lesson.title} in plain language and define its key ${lang.name} terminology.`,
    `Trace the line-by-line execution of ${lang.name} (${lang.stableVersion}) code examples and predict output.`,
    `Solve the hands-on practice problems, debug the broken scenario, and pass the knowledge check.`,
  ];

  const commonMistakes = [
    `Skipping boundary or invalid-input checks when applying ${lesson.title} in ${lang.name}.`,
    `Copying syntax without tracing execution order or checking ${lang.name} ${lang.stableVersion} semantics.`,
  ];

  const knowledgeChecks = [
    lesson.quiz,
    {
      question: `Before optimizing or refactoring "${lesson.title}" in ${lang.name}, what should you verify first?`,
      options: [
        "Correctness on normal and edge-case inputs",
        "Deleting all comments and tests",
        "Ignoring compiler/runtime warnings",
      ],
      answerIndex: 0,
    },
  ];

  const nextLessonSummary = nextLesson
    ? `Level ${idx + 2} (${levelMetaMap.get(nextLesson.level)?.label || nextLesson.level}): ${nextLesson.title}`
    : `Apply ${lang.name} in a live mock interview (/dashboard/interview?domain=${lang.id})`;

  return {
    ...lesson,
    levelLabel: levelMeta.label,
    order: levelMeta.order,
    prevLessonId: prevLesson ? prevLesson.id : null,
    nextLessonId: nextLesson ? nextLesson.id : null,
    prerequisites,
    learningObjectives,
    introduction: `In Level ${levelMeta.order} (${levelMeta.label}) of ${lang.name} (${lang.stableVersion}), you will master "${lesson.title}". ${lesson.concept}`,
    simpleExplanation: `${lesson.concept} ${lesson.analogy}`,
    detailedExplanation: `${depth.detailFocus} Specifically in ${lang.name} (${lang.stableVersion}): ${lesson.lineByLine.join(" ")}`,
    terminology,
    practicalExamples,
    executionInstructions,
    expectedOutput,
    realWorldApplications: `${lesson.title} is used across production ${lang.name} services, technical coding interviews, automated tests, and bug triage.`,
    commonMistakes,
    exercises: practiceProblems,
    practiceProblems,
    shortAnswerQuestion,
    debuggingExercise,
    miniProject,
    knowledgeChecks,
    summary: `Key takeaway: ${lesson.concept} Always verify edge cases and trace each step against ${lang.name} ${lang.stableVersion} documentation.`,
    nextLesson: nextLessonSummary,
    nextRecommendedAction: nextLesson
      ? `Advance to ${nextLessonSummary}`
      : `Practice ${lang.name} in /dashboard/interview`,
  };
}

module.exports = {
  EXECUTION_INSTRUCTIONS,
  enrichLanguageLesson,
};

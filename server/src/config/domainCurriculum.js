const { DOMAINS } = require("./domains");
const { CURRICULUM_LEVELS } = require("./languageCatalog");

/**
 * Category-specific technical blueprints so each of the 50 domains gets
 * authentic terminology, troubleshooting failure modes, architecture trade-offs,
 * and assessment questions rather than generic identical text.
 */
const CATEGORY_BLUEPRINTS = {
  backend_systems: {
    ids: new Set([
      "python", "java", "fullstack", "backend", "software-engineer", "cpp", "javascript",
      "nodejs-express", "django-fastapi", "spring-boot", "golang", "rust", "dotnet-csharp",
      "php-laravel", "ruby-rails", "graphql-api", "system-design-arch",
    ]),
    categoryLabel: "Software & Backend Engineering",
    terminology: [
      { term: "Idempotency", definition: "Repeating the same request produces the same state change without duplicate side effects." },
      { term: "Latency vs Throughput", definition: "Latency measures single-request duration; throughput measures requests completed per second." },
      { term: "N+1 Query", definition: "Fetching N child records with N separate queries instead of one batched query or join." },
    ],
    troubleshootFocus: "5xx spikes, connection pool exhaustion, race conditions, and slow database queries",
    troubleshootQuestion: "When an API endpoint suddenly slows down under load due to repeated per-item database calls, what is the root cause?",
    troubleshootOptions: ["An N+1 query pattern or missing index", "Too much CSS", "Using UTF-8 encoding"],
    troubleshootAnswer: 0,
    archQuestion: "Why should write endpoints that process payments or orders enforce idempotency keys?",
    archOptions: ["To allow safe client retries without duplicate charges/records", "To disable authentication", "To skip validation"],
    archAnswer: 0,
  },
  frontend_mobile: {
    ids: new Set([
      "frontend", "web-developer", "android", "react-nextjs", "typescript", "flutter-dart",
      "ios-swift", "ui-ux-design",
    ]),
    categoryLabel: "Frontend, Mobile & Design",
    terminology: [
      { term: "State Reconciliation", definition: "Updating the UI tree efficiently when underlying component state changes." },
      { term: "WCAG AA Contrast", definition: "Minimum 4.5:1 contrast ratio for normal text so content stays legible." },
      { term: "Core Web Vitals (LCP/CLS)", definition: "User-centric metrics for main content load speed and visual stability." },
    ],
    troubleshootFocus: "unnecessary re-renders, layout shifts (CLS), broken keyboard focus, and stale async state",
    troubleshootQuestion: "What prevents runtime crashes when an async network call finishes after a UI screen/component has unmounted?",
    troubleshootOptions: ["Canceling or guarding state updates on unmount", "Increasing font size", "Removing all loading states"],
    troubleshootAnswer: 0,
    archQuestion: "Why should interactive controls use native `<button>` elements or proper accessibility semantics?",
    archOptions: ["To guarantee keyboard navigation, focus, and screen-reader support", "To disable CSS styling", "To bypass state management"],
    archAnswer: 0,
  },
  data_ai: {
    ids: new Set([
      "data-analyst", "data-scientist", "ml-engineer", "ai-engineer", "dba", "sql",
      "sql-database", "mongodb-nosql", "llm-genai", "nlp-engineer", "computer-vision",
      "data-engineering",
    ]),
    categoryLabel: "Data, Databases & AI/ML",
    terminology: [
      { term: "Data Leakage", definition: "When test/future information leaks into training or feature scaling, inflating offline metrics." },
      { term: "Execution Plan (EXPLAIN)", definition: "Database planner's step-by-step strategy showing index scans vs full table scans." },
      { term: "Precision vs Recall", definition: "Precision measures correctness of positive predictions; recall measures coverage of actual positives." },
    ],
    troubleshootFocus: "data leakage, skewed joins, missing indexes, class imbalance, and hallucinated model outputs",
    troubleshootQuestion: "Why must feature scaling or imputation parameters be fit ONLY on the training split?",
    troubleshootOptions: ["To prevent data leakage from the test set", "To double dataset size", "To remove primary keys"],
    troubleshootAnswer: 0,
    archQuestion: "When evaluating an imbalanced classifier (1% positive class), why is raw accuracy misleading?",
    archOptions: ["Predicting the majority class gives 99% accuracy with 0% recall", "Accuracy cannot be computed for binary labels", "Precision is always 100%"],
    archAnswer: 0,
  },
  cloud_infra_sec: {
    ids: new Set([
      "devops", "cloud", "cybersecurity", "aws-cloud", "kubernetes-docker", "blockchain-web3",
      "sre-reliability", "security-appsec", "embedded-iot", "game-dev",
    ]),
    categoryLabel: "Cloud, DevOps, Security & Systems",
    terminology: [
      { term: "Least Privilege", definition: "Granting identities only the minimum permissions required for their specific task." },
      { term: "SLO & Error Budget", definition: "Target reliability threshold (e.g. 99.9%) and the allowable downtime margin before freezing risky releases." },
      { term: "Defense in Depth", definition: "Layering independent security controls so a single failure does not compromise the system." },
    ],
    troubleshootFocus: "CrashLoopBackOff/health-check failures, IAM permission denials, memory limits, and injection/auth bypasses",
    troubleshootQuestion: "What is the primary purpose of enforcing Least Privilege on IAM roles and service accounts?",
    troubleshootOptions: ["Limiting blast radius if a credential or service is compromised", "Making deployments slower", "Disabling TLS encryption"],
    troubleshootAnswer: 0,
    archQuestion: "Why do SRE teams pair liveness/readiness probes with an Error Budget?",
    archOptions: ["To route traffic safely only to healthy instances and balance velocity vs reliability", "To hide 5xx errors", "To skip automated rollbacks"],
    archAnswer: 0,
  },
  ops_product_qa: {
    ids: new Set([
      "qa-engineer", "computer-operator", "technical-support", "data-entry-operator",
      "back-office-executive", "it-helpdesk", "product-manager",
    ]),
    categoryLabel: "QA, IT Operations & Product Execution",
    terminology: [
      { term: "Root Cause Analysis (RCA)", definition: "Tracing a symptom back to the underlying process, configuration, or data defect." },
      { term: "Acceptance Criteria", definition: "Testable, unambiguous pass/fail conditions defining when a feature or task is complete." },
      { term: "Test Pyramid", definition: "Balancing fast unit/integration tests at the base with focused end-to-end tests at the top." },
    ],
    troubleshootFocus: "flaky regressions, unclear reproduction steps, data validation errors, and ambiguous handoffs",
    troubleshootQuestion: "What makes a bug report or incident ticket immediately actionable for engineering?",
    troubleshootOptions: ["Exact reproduction steps, expected vs actual behavior, and environment/log evidence", "A one-word summary", "Skipping error screenshots"],
    troubleshootAnswer: 0,
    archQuestion: "Why is data validation at the point of entry (schema + constraints) critical for operations?",
    archOptions: ["It prevents corrupted records from propagating into downstream reports and workflows", "It deletes historical records", "It replaces backups"],
    archAnswer: 0,
  },
};

function getBlueprint(domainId) {
  for (const bp of Object.values(CATEGORY_BLUEPRINTS)) {
    if (bp.ids.has(domainId)) return bp;
  }
  return CATEGORY_BLUEPRINTS.backend_systems;
}

function buildDomainCurriculum(domain) {
  const bp = getBlueprint(domain.id);
  const topics = Array.isArray(domain.topics) && domain.topics.length >= 6
    ? domain.topics
    : [
        `${domain.title} Foundations`,
        "Core Methods & Workflows",
        "Practical Implementation",
        "Debugging & Troubleshooting",
        "Architecture & Scaling",
        "Production Readiness",
      ];
  const focusList = String(domain.focus || domain.description || domain.title)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const primaryTool = focusList[0] || domain.title;
  const secondaryTool = focusList[1] || focusList[0] || domain.title;

  const modules = [
    {
      id: `${domain.id}-abs-1`,
      level: "absolute-beginner",
      levelLabel: "Absolute Beginner",
      order: 1,
      title: `Foundations & Terminology for ${domain.title}`,
      topic: topics[0],
      concept: `${domain.title} focuses on ${domain.description}. Start by mastering the core vocabulary (${primaryTool}, ${secondaryTool}) and understanding what problems this role solves daily.`,
      analogy: `Think of ${topics[0]} as learning the map and traffic signs of ${bp.categoryLabel} before driving on the highway.`,
      terminology: [
        ...bp.terminology,
        { term: primaryTool, definition: `Primary technology/skill area in ${domain.title}: ${domain.focus}.` },
      ],
      workedExample: `Entry workflow in ${domain.title}: clarify the input requirements -> apply ${topics[0]} using ${primaryTool} -> verify expected output against clear acceptance criteria.`,
      objectives: [
        `Define key ${domain.title} terminology accurately without jargon confusion.`,
        `Explain how ${primaryTool} and ${secondaryTool} fit into ${topics[0]}.`,
      ],
      commonMistakes: [
        `Jumping straight into advanced ${domain.title} frameworks before understanding ${topics[0]}.`,
      ],
      exercisePrompt: `In your own words, summarize the goal of "${topics[0]}" in ${domain.title} and list two real tasks it solves.`,
      nextRecommendedAction: `Advance to Beginner: ${topics[1]}`,
      quiz: {
        question: `Which foundational topic introduces the core building blocks of ${domain.title}?`,
        options: [topics[0], "Skipping fundamentals", "Unverified production edits"],
        answerIndex: 0,
      },
    },
    {
      id: `${domain.id}-beg-1`,
      level: "beginner",
      levelLabel: "Beginner",
      order: 2,
      title: `Core Concepts: ${topics[0]} & ${topics[1]}`,
      topic: topics[0],
      concept: `Learn the fundamental methods of ${topics[0]} with ${primaryTool}, focusing on clean inputs, deterministic outputs, and readable structure.`,
      analogy: `Mastering ${topics[0]} is like learning standard measurements before cooking multi-course meals.`,
      terminology: [
        { term: topics[0], definition: `First core pillar of ${domain.title}.` },
        { term: topics[1], definition: `Second core pillar building directly on ${topics[0]}.` },
      ],
      workedExample: `Beginner drill: build a minimal ${primaryTool} example covering "${topics[0]}", test 1 valid input and 1 invalid/edge input.`,
      objectives: [
        `Apply ${primaryTool} fundamentals to solve small, well-scoped ${topics[0]} tasks.`,
        `Verify both happy-path and edge-case behavior.`,
      ],
      commonMistakes: [
        `Assuming inputs are always valid instead of checking edge cases early.`,
      ],
      exercisePrompt: `Design a 10-line or 3-step example demonstrating ${topics[0]} with ${primaryTool}.`,
      nextRecommendedAction: `Advance to Elementary: ${topics[1]}`,
      quiz: {
        question: `When practicing ${topics[0]} in ${domain.title}, what should you test alongside the happy path?`,
        options: ["Boundary and invalid inputs", "Only empty screenshots", "Nothing at all"],
        answerIndex: 0,
      },
    },
    {
      id: `${domain.id}-elem-1`,
      level: "elementary",
      levelLabel: "Elementary",
      order: 3,
      title: `Structured Workflows: ${topics[1]}`,
      topic: topics[1],
      concept: `Combine basic building blocks into repeatable workflows for ${topics[1]} using ${secondaryTool}, organizing data and responsibilities cleanly.`,
      analogy: `Moving from single bricks to framed walls with clear blueprints.`,
      terminology: [
        { term: topics[1], definition: `Core structural discipline in ${domain.title}.` },
      ],
      workedExample: `Workflow checklist for ${topics[1]}: separate configuration from logic, validate inputs at boundaries, and keep steps modular.`,
      objectives: [
        `Structure multi-step ${topics[1]} tasks cleanly using ${secondaryTool}.`,
        `Avoid duplicated logic across related ${domain.title} workflows.`,
      ],
      commonMistakes: [
        `Mixing unrelated responsibilities into a single monolithic block during ${topics[1]}.`,
      ],
      exercisePrompt: `Break a "${topics[1]}" task into 3 modular steps with clear inputs and outputs.`,
      nextRecommendedAction: `Advance to Intermediate: ${topics[2]}`,
      quiz: {
        question: `Why do ${domain.title} practitioners modularize "${topics[1]}" workflows?`,
        options: ["To isolate failures, simplify testing, and reuse clean components", "To duplicate code", "To hide errors"],
        answerIndex: 0,
      },
    },
    {
      id: `${domain.id}-int-1`,
      level: "intermediate",
      levelLabel: "Intermediate",
      order: 4,
      title: `Practical Applications: ${topics[2]}`,
      topic: topics[2],
      concept: `Apply ${topics[2]} to realistic scenarios combining ${focusList.slice(0, 3).join(", ")}, balancing correctness, maintainability, and speed.`,
      analogy: `Transitioning from practice drills to real match conditions with realistic constraints.`,
      terminology: [
        { term: topics[2], definition: `Applied practice area essential for mid-level ${domain.title} roles.` },
      ],
      workedExample: `Applied scenario: implement "${topics[2]}" end-to-end, instrument key outputs, and document trade-offs made with ${primaryTool}.`,
      objectives: [
        `Deliver a working solution for ${topics[2]} under realistic constraints.`,
        `Explain why one approach in ${topics[2]} beats alternatives.`,
      ],
      commonMistakes: [
        `Over-engineering ${topics[2]} before measuring real requirements.`,
      ],
      exercisePrompt: `Outline a practical implementation of "${topics[2]}" using ${focusList.slice(0, 2).join(" & ")}.`,
      nextRecommendedAction: `Advance to Upper Intermediate: ${topics[3]} & Troubleshooting`,
      quiz: {
        question: `In ${domain.title}, what should guide technology choices for "${topics[2]}"?`,
        options: ["Measurable requirements, reliability, and maintainability", "Guesswork", "Hype alone"],
        answerIndex: 0,
      },
    },
    {
      id: `${domain.id}-upint-1`,
      level: "upper-intermediate",
      levelLabel: "Upper Intermediate",
      order: 5,
      title: `Troubleshooting & Edge Cases: ${topics[3]}`,
      topic: topics[3],
      concept: `Diagnose production defects in ${domain.title}—specifically ${bp.troubleshootFocus}—using reproducible steps, logs, and targeted verification.`,
      analogy: `Working like a detective: isolate one variable at a time using evidence instead of guessing.`,
      terminology: [
        { term: "Reproducible Baseline", definition: "Smallest test case that reliably triggers a defect before fixing it." },
      ],
      workedExample: `Triage playbook for ${topics[3]}: 1) Reproduce reliably -> 2) Inspect telemetry/logs -> 3) Fix root cause -> 4) Add regression check.`,
      objectives: [
        `Troubleshoot ${bp.troubleshootFocus} systematically.`,
        `Write regression checks so fixed ${topics[3]} bugs never return.`,
      ],
      commonMistakes: [
        `Patching symptoms blindly without verifying the root cause of ${topics[3]} failures.`,
      ],
      exercisePrompt: `Describe how you would diagnose a failure in "${topics[3]}" step by step.`,
      nextRecommendedAction: `Advance to Advanced: ${topics[4]}`,
      quiz: {
        question: bp.troubleshootQuestion,
        options: bp.troubleshootOptions,
        answerIndex: bp.troubleshootAnswer,
      },
    },
    {
      id: `${domain.id}-adv-1`,
      level: "advanced",
      levelLabel: "Advanced",
      order: 6,
      title: `Architecture & Optimization: ${topics[4]} & ${topics[5]}`,
      topic: topics[4],
      concept: `Master high-impact design decisions across ${topics[4]} and ${topics[5]}—evaluating scalability, security, cost, and operational reliability.`,
      analogy: `Designing bridges for peak rush-hour load and unexpected storms, not just sunny Sunday traffic.`,
      terminology: [
        { term: topics[4], definition: `Advanced optimization & reliability pillar in ${domain.title}.` },
        { term: topics[5], definition: `Production excellence & governance pillar in ${domain.title}.` },
      ],
      workedExample: `Architecture review for ${domain.title}: measure baseline bottlenecks in ${topics[4]}, eliminate single points of failure, and enforce ${topics[5]} guardrails.`,
      objectives: [
        `Evaluate architectural trade-offs in ${topics[4]} with concrete metrics.`,
        `Embed ${topics[5]} safeguards into daily delivery.`,
      ],
      commonMistakes: [
        `Optimizing blindly without profiling or ignoring failure modes in ${topics[4]}.`,
      ],
      exercisePrompt: `Compare two competing designs for "${topics[4]}" in ${domain.title} and justify your choice.`,
      nextRecommendedAction: `Advance to Expert: ${domain.title} Capstone & Interview Prep`,
      quiz: {
        question: bp.archQuestion,
        options: bp.archOptions,
        answerIndex: bp.archAnswer,
      },
    },
    {
      id: `${domain.id}-exp-1`,
      level: "expert",
      levelLabel: "Expert / Specialization",
      order: 7,
      title: `Capstone Project & Interview Prep: ${domain.title}`,
      topic: topics[5],
      concept: `Synthesize all 6 pillars (${topics.join(", ")}) into a portfolio-ready capstone and prepare clear, evidence-backed answers for ${domain.title} interviews.`,
      analogy: `The final dress rehearsal combining every technique under real interview scrutiny.`,
      terminology: [
        { term: "Trade-off Articulation", definition: "Explaining why you chose an approach, what alternatives exist, and when you would switch." },
      ],
      workedExample: `Capstone brief for ${domain.title}: build & document a project covering ${topics[2]}, ${topics[3]}, and ${topics[4]} using ${focusList.slice(0, 3).join(", ")}, with tests and a 2-minute architecture pitch.`,
      objectives: [
        `Deliver an end-to-end ${domain.title} capstone with automated checks.`,
        `Defend design choices and failure recovery in mock interviews.`,
      ],
      commonMistakes: [
        `Listing buzzwords without being able to explain how ${topics[3]} or ${topics[4]} actually work.`,
      ],
      exercisePrompt: `Prepare a 3-bullet STAR story from your ${domain.title} project covering challenge, trade-off, and measurable outcome.`,
      nextRecommendedAction: `Launch AI Mock Interview for ${domain.title} (/dashboard/interview?domain=${domain.id})`,
      quiz: {
        question: `In a senior ${domain.title} interview, what demonstrates genuine mastery?`,
        options: [
          "Explaining concrete trade-offs, failure modes, and measurable verification",
          "Memorizing buzzwords without examples",
          "Claiming a design has zero downsides",
        ],
        answerIndex: 0,
      },
    },
  ];

  return {
    domainId: domain.id,
    title: domain.title,
    icon: domain.icon,
    description: domain.description,
    category: bp.categoryLabel,
    focus: domain.focus,
    topics,
    levelsCount: CURRICULUM_LEVELS.length,
    modules: modules.map((mod, idx) => {
      const nextMod = idx < modules.length - 1 ? modules[idx + 1] : null;
      const prerequisites =
        idx === 0
          ? `None — designed from scratch for absolute beginners starting ${domain.title}.`
          : `Complete Level ${idx} (${modules[idx - 1].levelLabel}: ${modules[idx - 1].title}) before advancing.`;
      const nextLesson = nextMod
        ? `Level ${idx + 2} (${nextMod.levelLabel}): ${nextMod.title}`
        : `Complete a live AI Mock Interview for ${domain.title} (/dashboard/interview?domain=${domain.id})`;

      return {
        ...mod,
        learningObjectives: mod.objectives,
        prerequisites,
        introduction: `Level ${mod.order} (${mod.levelLabel}) introduces "${mod.topic}" within ${domain.title}. Mastering this builds directly toward production readiness in ${focusList.slice(0, 3).join(", ")}.`,
        simpleExplanation: `${mod.concept} ${mod.analogy}`,
        detailedExplanation: `At the ${mod.levelLabel} stage of ${domain.title}, "${mod.topic}" requires applying ${primaryTool} and ${secondaryTool} with clear boundaries, measurable verification, and awareness of ${bp.troubleshootFocus}.`,
        practicalExamples: [
          {
            level: "basic",
            title: `Basic Example — Core ${mod.topic} Walkthrough`,
            scenario: mod.workedExample,
            expectedOutcome: `Produces a verifiable ${domain.title} artifact for ${mod.topic} with clear inputs and outputs.`,
          },
          {
            level: "intermediate",
            title: `Intermediate Example — ${primaryTool} & ${secondaryTool} Integration`,
            scenario: `Connect ${primaryTool} with ${secondaryTool} to implement "${mod.topic}" across a realistic multi-step workflow.`,
            expectedOutcome: `Modular workflow where each step validates inputs before passing data onward.`,
          },
          {
            level: "advanced",
            title: `Advanced Example — Scalability & Trade-Off Optimization`,
            scenario: `Design "${mod.topic}" for higher concurrency or larger data volume while keeping latency, cost, and reliability bounded.`,
            expectedOutcome: `Documented trade-off choices backed by baseline measurements.`,
          },
          {
            level: "real-world",
            title: `Real-World Example — Production ${domain.title} Delivery`,
            scenario: `Apply "${mod.topic}" in a production ${domain.title} team workflow with peer review, automated checks, and monitoring.`,
            expectedOutcome: `Repeatable, auditable delivery without manual guesswork.`,
          },
          {
            level: "edge-case",
            title: `Edge-Case Example — ${bp.troubleshootFocus}`,
            scenario: `Stress-test "${mod.topic}" against ${bp.troubleshootFocus}, confirming graceful failure handling and clear diagnostics.`,
            expectedOutcome: `No silent failures; invalid inputs or bottlenecks are caught early and logged cleanly.`,
          },
        ],
        realWorldApplications: `Applied daily by ${domain.title} teams working with ${domain.focus} across real-world delivery, code/design reviews, and incident triage.`,
        exercises: [
          mod.exercisePrompt,
          `Scenario Drill: Identify one realistic failure mode in "${mod.topic}" for ${domain.title} and write a verification check to catch it early.`,
          `Advanced Challenge: Propose an architecture or process improvement for "${mod.topic}" using ${primaryTool}, stating one measurable metric and one trade-off.`,
        ],
        shortAnswerQuestion: {
          prompt: `In 1–3 sentences, explain "${mod.topic}" in ${domain.title}, how ${primaryTool} is used, and one failure mode to guard against.`,
          expectedConcepts: [
            primaryTool.toLowerCase().split(/\s+/)[0],
            ...mod.topic
              .toLowerCase()
              .split(/[^a-z0-9]+/)
              .filter((w) => w.length >= 4)
              .slice(0, 3),
            "test",
            "verify",
          ],
          sampleAnswer: `${mod.concept} Use ${primaryTool} with clear boundaries, test edge cases early, and verify outcomes with repeatable checks.`,
        },
        debuggingExercise: {
          prompt: `Debugging Scenario (${domain.title} — ${mod.levelLabel}): A team's "${mod.topic}" workflow fails intermittently under load or malformed inputs (${bp.troubleshootFocus}).`,
          diagnosisHint: `Reproduce the issue with a minimal baseline, inspect logs/metrics, and verify ${primaryTool} assumptions.`,
          fixSummary: `Fix the underlying root cause rather than masking symptoms, and add an automated check covering ${mod.topic}.`,
        },
        miniProject: `Mini-Project (${mod.levelLabel}): Build a small, verifiable ${domain.title} deliverable covering "${mod.topic}" using ${primaryTool}, including 1 happy-path test and 1 edge-case test.`,
        knowledgeChecks: [
          mod.quiz,
          {
            question: `When applying "${mod.topic}" in ${domain.title}, what should happen after fixing a defect?`,
            options: [
              "Add a repeatable check or test so the regression cannot return",
              "Delete logs to save space",
              "Skip verification",
            ],
            answerIndex: 0,
          },
        ],
        summary: `Summary: ${mod.concept} Verify "${mod.topic}" with clear inputs, edge-case checks, and repeatable evidence.`,
        nextLesson,
        prevModuleId: idx > 0 ? modules[idx - 1].id : null,
        nextModuleId: nextMod ? nextMod.id : null,
      };
    }),
  };
}

const DOMAIN_CURRICULA = DOMAINS.map(buildDomainCurriculum);

function getDomainCurriculum(domainId) {
  const key = String(domainId || "").toLowerCase().trim();
  return DOMAIN_CURRICULA.find((d) => d.domainId === key) || null;
}

module.exports = {
  DOMAIN_CURRICULA,
  getDomainCurriculum,
};

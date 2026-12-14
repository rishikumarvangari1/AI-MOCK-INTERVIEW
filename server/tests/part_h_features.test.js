const test = require("node:test");
const assert = require("node:assert/strict");
const {
  routeModelForTask,
  parseAndValidateStructuredJson,
  getStructuredOutputStats,
  budgetContextPieces,
  executeAllowedAssistantTool,
  scheduleFsrsNext,
  interleaveTopics,
  evaluateConfidenceCalibration,
} = require("../src/services/partHService");

test("F138 & F139: Model routing downgrades on low budget and structured output repairs trailing commas", () => {
  const high = routeModelForTask("judging", 100);
  assert.equal(high.available, true);
  assert.equal(high.downgradedForBudget, false);

  const low = routeModelForTask("judging", 10);
  assert.equal(low.downgradedForBudget, true);

  const exhausted = routeModelForTask("judging", 0);
  assert.equal(exhausted.available, false);

  const repaired = parseAndValidateStructuredJson('```json\n{"score": 8,}\n```', ["score"], { score: 0 });
  assert.equal(repaired.valid, true);
  assert.equal(repaired.data.score, 8);
  assert.ok(getStructuredOutputStats().total >= 1);
});

test("F144 & F137: Context budgeting preserves code blocks and tool allow-list blocks unknown tools", () => {
  const budgeted = budgetContextPieces(
    [
      { id: "code", priority: 10, text: "```js\nconst a = 1;\n```" },
      { id: "extra", priority: 1, text: "word ".repeat(500) },
    ],
    40
  );
  assert.equal(budgeted.kept[0].id, "code");
  assert.ok(budgeted.usedTokens <= 40);

  const badTool = executeAllowedAssistantTool("delete_database", {});
  assert.equal(badTool.ok, false);

  const okTool = executeAllowedAssistantTool("open_lesson", { slug: "sql-joins" });
  assert.equal(okTool.ok, true);
  assert.ok(okTool.result.path.includes("sql-joins"));
});

test("F174 & F175: FSRS interval grows on good/easy, interleaving caps streaks, calibration enforces min sample", () => {
  const fsrs = scheduleFsrsNext({ stabilityDays: 2, difficulty: 5 }, "good");
  assert.ok(fsrs.intervalDays >= 3);
  assert.ok(fsrs.sources.length >= 2);

  const mixed = interleaveTopics(
    [{ topic: "sql" }, { topic: "sql" }, { topic: "sql" }, { topic: "os" }, { topic: "dsa" }],
    1
  );
  assert.equal(mixed.length, 5);
  assert.notEqual(mixed[0].topic, mixed[1].topic);

  const tooFew = evaluateConfidenceCalibration([{ confidence: "high", correct: true }]);
  assert.equal(tooFew.sufficientData, false);

  const overconf = evaluateConfidenceCalibration([
    { confidence: "high", correct: false },
    { confidence: "high", correct: false },
    { confidence: "high", correct: false },
    { confidence: "high", correct: true },
    { confidence: "high", correct: false },
  ]);
  assert.equal(overconf.sufficientData, true);
  assert.equal(overconf.verdict, "overconfident");
});

const {
  evaluateJudgeCalibration,
  evaluateRetrievalMetrics,
  recordDomainEvent,
  replayDomainEvents,
  findShortestSkillPath,
  DEFAULT_SKILL_GRAPH,
  recommendNextLessons,
  recordWebVital,
  getWebVitalsSummary,
} = require("../src/services/partHService");

test("F140 & F141: Judge calibration and RAG Recall@k / MRR compute accurately", () => {
  const judge = evaluateJudgeCalibration([
    { humanScore: 8, aiScore: 8 },
    { humanScore: 5, aiScore: 6 },
    { humanScore: 2, aiScore: 7 },
  ]);
  assert.equal(judge.count, 3);
  assert.equal(judge.agreementRate, 0.67);

  const rag = evaluateRetrievalMetrics([
    { expectedId: "doc1", retrievedIds: ["doc1", "doc2"] },
    { expectedId: "doc3", retrievedIds: ["doc2", "doc3"] },
  ], 5);
  assert.equal(rag.recallAtK, 1);
  assert.equal(rag.mrr, 0.75);
});

test("F146 & F149 & F151 & F163: Event replay, skill graph shortest path, private recommendations, and Web Vitals p75", () => {
  const ev1 = recordDomainEvent("LessonCompleted", "u1");
  const ev2 = recordDomainEvent("SessionFinished", "u1");
  const replay = replayDomainEvents([ev1, ev2], "u1");
  assert.equal(replay.lessonsCompleted, 1);
  assert.equal(replay.sessionsFinished, 1);

  const path = findShortestSkillPath(DEFAULT_SKILL_GRAPH, "html", "react");
  assert.deepEqual(path, ["html", "javascript", "react"]);

  const recs = recommendNextLessons(["sql"]);
  assert.ok(recs[0].reason.includes("your own history"));

  assert.equal(recordWebVital({ name: "LCP", value: 1200 }), true);
  assert.equal(recordWebVital({ name: "INVALID", value: 10 }), false);
  const summary = getWebVitalsSummary();
  assert.ok(summary.LCP.count >= 1);
});

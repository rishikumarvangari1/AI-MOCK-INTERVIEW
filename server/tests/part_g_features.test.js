const test = require("node:test");
const assert = require("node:assert/strict");
const {
  generateProjectDeepDive,
  buildVivaPack,
  isGdTopicSafe,
  generateSimulatedGdTurns,
  buildIntroDraft,
  evaluateTeachBack,
  parseRecruiterEmail,
} = require("../src/services/partGService");

test("F106: Project Deep-Dive quotes exact resume lines and asks for details when empty", () => {
  const empty = generateProjectDeepDive("");
  assert.equal(empty.needsMoreDetail, true);

  const line = "Built an Express API with PostgreSQL indexing for search.";
  const res = generateProjectDeepDive(`- ${line}`);
  assert.equal(res.needsMoreDetail, false);
  assert.equal(res.questions[0].sourceLine, line);
  assert.ok(res.questions[0].question.includes(line));
});

test("F107 & F110: Viva pack marks missing fields and Intro builder estimates WPM time", () => {
  const viva = buildVivaPack({ title: "Smart Portal" });
  assert.ok(viva.questions.some((q) => q.outline === "[add details]"));

  const intro = buildIntroDraft({
    name: "Asha",
    education: "a CS student",
    project: "an API gateway",
    skills: "Node.js and SQL",
    goal: "backend engineering",
    wpm: 120,
  });
  assert.ok(intro.draft.includes("Asha"));
  assert.ok(intro.wordCount > 10);
  assert.ok(intro.estimatedSeconds > 0);
});

test("F108 & F117 & F126: GD filter blocks sensitive topics, Teach-It-Back & email parser work", () => {
  assert.equal(isGdTopicSafe("politics and elections"), false);
  const blocked = generateSimulatedGdTurns("politics and elections");
  assert.equal(blocked.blocked, true);

  const okGd = generateSimulatedGdTurns("AI tools in education", "They help review concepts");
  assert.equal(okGd.blocked, false);
  assert.equal(okGd.turns.length, 2);

  const tb = evaluateTeachBack("A B-tree index speeds up read queries.", ["index", "b-tree", "write"]);
  assert.deepEqual(tb.covered, ["index", "b-tree"]);
  assert.deepEqual(tb.missing, ["write"]);

  const parsed = parseRecruiterEmail("We would like to schedule an interview on 2026-12-10 at 10:30 am.");
  assert.equal(parsed.proposed.detectedStage, "interview");
  assert.equal(parsed.proposed.detectedDate, "2026-12-10");
});

const {
  CASE_LIBRARY,
  ENGLISH_EXERCISES,
  CAREER_PATHS,
  getDailyPersonalQuestion,
  computePerformanceInsights,
} = require("../src/services/partGService");

test("F109 & F111 & F122: Cases, English exercises, and Career Paths have sources/answer keys", () => {
  assert.ok(CASE_LIBRARY.length >= 2);
  assert.ok(CASE_LIBRARY.every((c) => Boolean(c.source)));
  assert.ok(ENGLISH_EXERCISES.every((e) => typeof e.answerIndex === "number"));
  assert.ok(CAREER_PATHS.every((p) => Array.isArray(p.sources) && p.sources.length > 0 && p.lastReviewed));
});

test("F116 & F133: Daily question works without streak pressure and insights enforce minimum sample guard", () => {
  const dq = getDailyPersonalQuestion(new Date("2026-12-06"));
  assert.ok(dq.question && dq.note.includes("skipping is free"));

  const low = computePerformanceInsights([{ overallScore: 7 }]);
  assert.equal(low.sufficientData, false);

  const ok = computePerformanceInsights([{ overallScore: 7 }, { overallScore: 8 }, { overallScore: 9 }]);
  assert.equal(ok.sufficientData, true);
  assert.equal(ok.averageScore, 8);
});

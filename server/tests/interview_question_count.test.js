const { after, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Interview = require("../src/models/Interview");
const { getFallbackQuestions } = require("../src/config/questionBank");
const { setProviderOverride } = require("../src/services/aiService");
const {
  evaluateCompleteInterview,
  generateInterviewQuestions,
} = require("../src/services/interviewEvaluationEngine");

after(() => setProviderOverride(null));

test("generates twenty AI interview questions and persists their count", async () => {
  setProviderOverride(async () =>
    JSON.stringify({
      questions: Array.from({ length: 20 }, (_, index) => ({
        text: `Distinct interview question ${index + 1}?`,
        level: index < 7 ? "beginner" : index < 14 ? "intermediate" : "advanced",
        topic: `Topic ${index + 1}`,
        expectedConcepts: [`Concept ${index + 1}`],
        referenceAnswer: `Reference answer ${index + 1}.`,
      })),
    })
  );

  const generated = await generateInterviewQuestions({
    domainId: "python",
    domainTitle: "Python Developer",
    topics: ["Python"],
    questionCount: 20,
  });

  assert.equal(generated.questions.length, 20);
  assert.equal(generated.questions[19].id, 20);

  const interview = new Interview({
    userId: new mongoose.Types.ObjectId(),
    domain: "Python Developer",
    questionCount: 20,
    questions: generated.questions,
  });
  await interview.validate();
  assert.equal(interview.questionCount, 20);
});

test("offline interview question banks provide twenty distinct questions, including coding", () => {
  const general = getFallbackQuestions("python", 20);
  const coding = getFallbackQuestions("python", 20, "coding");

  assert.equal(general.length, 20);
  assert.equal(new Set(general.map((question) => question.text)).size, 20);
  assert.equal(coding.length, 20);
  assert.equal(new Set(coding.map((question) => question.text)).size, 20);
  assert.ok(coding.every((question) => question.sampleInput && question.testCases.length));
});

test("scores all twenty interview answers and returns one evaluation per question", async () => {
  const questions = Array.from({ length: 20 }, (_, index) => ({
    id: index + 1,
    text: `Question ${index + 1}`,
    topic: `Topic ${index + 1}`,
    referenceAnswer: `Reference answer ${index + 1}`,
    expectedConcepts: [`Concept ${index + 1}`],
  }));
  const answers = questions.map((question) => `My answer for ${question.id}.`);
  setProviderOverride(async () =>
    JSON.stringify({
      evaluations: questions.map((question) => ({
        questionId: question.id,
        semanticRelevance: 80,
        technicalCorrectness: 80,
        completeness: 80,
        clarity: 80,
        practicalApplication: 80,
      })),
    })
  );

  const result = await evaluateCompleteInterview({
    domainTitle: "Python Developer",
    questions,
    answers,
  });
  assert.equal(result.evaluations.length, 20);
  assert.ok(result.evaluations.every((evaluation) => evaluation.finalScore === 80));
});

test("uses a full twenty-question fallback when AI generation fails", async () => {
  setProviderOverride(async () => {
    throw new Error("Provider unavailable");
  });

  const generated = await generateInterviewQuestions({
    domainId: "python",
    domainTitle: "Python Developer",
    topics: ["Python"],
    questionCount: 20,
  });

  assert.equal(generated.questionSource, "fallback_bank");
  assert.equal(generated.questions.length, 20);
});

test("fallback bank normalizes difficulty and avoids duplicate question texts", () => {
  const qs = getFallbackQuestions("python", "intermediate");
  assert.equal(qs.length, 20);
  const unique = new Set(qs.map((q) => q.text.trim().toLowerCase()));
  assert.equal(unique.size, 20);
});

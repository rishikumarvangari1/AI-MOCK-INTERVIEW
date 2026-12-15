const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { LANGUAGE_CATALOG } = require("../src/config/languageCatalog");
const { DOMAIN_CURRICULA } = require("../src/config/domainCurriculum");

describe("Prompt 9 — Every Lesson Complete From Scratch to Advanced (14-Section Standard)", () => {
  it("validates all 126 programming language lessons across all 14 mandatory sections and runnable metadata", () => {
    let count = 0;

    for (const lang of LANGUAGE_CATALOG) {
      lang.lessons.forEach((lesson, idx) => {
        count += 1;
        // 1-7: Title, objectives, prerequisites, intro, simple, detailed, terminology
        assert.ok(lesson.title && lesson.title.length > 3, `${lesson.id} missing title`);
        assert.ok(Array.isArray(lesson.learningObjectives) && lesson.learningObjectives.length >= 2, `${lesson.id} missing objectives`);
        assert.ok(lesson.prerequisites && lesson.prerequisites.length > 5, `${lesson.id} missing prerequisites`);
        assert.ok(lesson.introduction && lesson.introduction.length > 10, `${lesson.id} missing introduction`);
        assert.ok(lesson.simpleExplanation && lesson.simpleExplanation.length > 10, `${lesson.id} missing simpleExplanation`);
        assert.ok(lesson.detailedExplanation && lesson.detailedExplanation.length > 15, `${lesson.id} missing detailedExplanation`);
        assert.ok(Array.isArray(lesson.terminology) && lesson.terminology.length >= 2, `${lesson.id} missing terminology`);

        // 8-10: Practical examples (>= 2 distinct), real-world applications, common mistakes
        assert.ok(Array.isArray(lesson.practicalExamples) && lesson.practicalExamples.length >= 2, `${lesson.id} needs >= 2 practical examples`);
        assert.notEqual(lesson.practicalExamples[0].title, lesson.practicalExamples[1].title);
        assert.ok(lesson.realWorldApplications && lesson.realWorldApplications.length > 10, `${lesson.id} missing realWorldApplications`);
        assert.ok(Array.isArray(lesson.commonMistakes) && lesson.commonMistakes.length >= 2, `${lesson.id} missing commonMistakes`);

        // Programming-specific fields: runnable code, execution instructions, expected output, line-by-line, debugging, practice problems, mini-project
        assert.ok(lesson.codeExample && lesson.codeExample.length > 5, `${lesson.id} missing codeExample`);
        assert.ok(lesson.executionInstructions && lesson.executionInstructions.length > 10, `${lesson.id} missing executionInstructions`);
        assert.ok(lesson.expectedOutput && lesson.expectedOutput.length > 0, `${lesson.id} missing expectedOutput`);
        assert.ok(Array.isArray(lesson.lineByLine) && lesson.lineByLine.length >= 1, `${lesson.id} missing lineByLine`);
        assert.ok(lesson.debuggingExercise?.prompt && lesson.debuggingExercise?.diagnosisHint, `${lesson.id} missing debuggingExercise`);
        assert.ok(Array.isArray(lesson.practiceProblems) && lesson.practiceProblems.length >= 2, `${lesson.id} needs >= 2 practiceProblems`);
        assert.ok(lesson.miniProject && lesson.miniProject.length > 10, `${lesson.id} missing miniProject`);

        // 12-14: Knowledge checks, summary, next lesson
        assert.ok(Array.isArray(lesson.knowledgeChecks) && lesson.knowledgeChecks.length >= 2, `${lesson.id} needs >= 2 knowledgeChecks`);
        assert.ok(lesson.summary && lesson.summary.length > 10, `${lesson.id} missing summary`);
        assert.ok(lesson.nextLesson && lesson.nextLesson.length > 5, `${lesson.id} missing nextLesson`);

        if (idx === 0) {
          assert.match(lesson.prerequisites, /none|absolute beginner/i);
        }
      });
    }

    assert.equal(count, 126);
  });

  it("validates all 350 career domain modules across all 14 mandatory sections", () => {
    let count = 0;

    for (const domain of DOMAIN_CURRICULA) {
      domain.modules.forEach((mod, idx) => {
        count += 1;
        assert.ok(mod.title && mod.title.length > 3, `${mod.id} missing title`);
        assert.ok(Array.isArray(mod.learningObjectives) && mod.learningObjectives.length >= 2, `${mod.id} missing learningObjectives`);
        assert.ok(mod.prerequisites && mod.prerequisites.length > 5, `${mod.id} missing prerequisites`);
        assert.ok(mod.introduction && mod.introduction.length > 10, `${mod.id} missing introduction`);
        assert.ok(mod.simpleExplanation && mod.simpleExplanation.length > 10, `${mod.id} missing simpleExplanation`);
        assert.ok(mod.detailedExplanation && mod.detailedExplanation.length > 15, `${mod.id} missing detailedExplanation`);
        assert.ok(Array.isArray(mod.terminology) && mod.terminology.length >= 1, `${mod.id} missing terminology`);
        assert.ok(Array.isArray(mod.practicalExamples) && mod.practicalExamples.length >= 2, `${mod.id} needs >= 2 practicalExamples`);
        assert.notEqual(mod.practicalExamples[0].title, mod.practicalExamples[1].title);
        assert.ok(mod.realWorldApplications && mod.realWorldApplications.length > 10, `${mod.id} missing realWorldApplications`);
        assert.ok(Array.isArray(mod.commonMistakes) && mod.commonMistakes.length >= 1, `${mod.id} missing commonMistakes`);
        assert.ok(Array.isArray(mod.exercises) && mod.exercises.length >= 2, `${mod.id} needs >= 2 exercises`);
        assert.ok(mod.debuggingExercise?.prompt && mod.debuggingExercise?.fixSummary, `${mod.id} missing debuggingExercise`);
        assert.ok(mod.miniProject && mod.miniProject.length > 10, `${mod.id} missing miniProject`);
        assert.ok(Array.isArray(mod.knowledgeChecks) && mod.knowledgeChecks.length >= 2, `${mod.id} needs >= 2 knowledgeChecks`);
        assert.ok(mod.summary && mod.summary.length > 10, `${mod.id} missing summary`);
        assert.ok(mod.nextLesson && mod.nextLesson.length > 5, `${mod.id} missing nextLesson`);

        if (idx === 0) {
          assert.match(mod.prerequisites, /none|absolute beginner/i);
        }
      });
    }

    assert.equal(count, 350);
  });
});

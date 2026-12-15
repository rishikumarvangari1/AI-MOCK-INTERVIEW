const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const { buildDashboardSummary } = require("../src/controllers/dashboardController");

describe("Prompt 3 (20-Prompt Roadmap) — Placement Readiness Engine Breakdown", () => {
  it("handles missing assessment data cleanly without fabricating dimension scores", () => {
    const summary = buildDashboardSummary({
      user: { name: "New Student", email: "new@example.com" },
      interviews: [],
      resumes: [],
      lessonProgress: [],
      diagnostics: [],
      careerPlan: null,
    });

    assert.equal(summary.stats.readinessScore, 0);
    assert.equal(summary.readinessBreakdown.dimensions.technicalKnowledge, null);
    assert.equal(summary.readinessBreakdown.dimensions.communicationClarity, null);
    assert.equal(summary.readinessBreakdown.dimensions.problemSolving, null);
    assert.equal(summary.readinessBreakdown.dimensions.diagnosticAptitude, null);
    assert.equal(summary.readinessBreakdown.dimensions.practicalLabsPercent, 0);
    assert.ok(summary.readinessBreakdown.disclaimer.includes("does not guarantee"));
    assert.ok(summary.readinessBreakdown.recommendedNextSteps.length >= 2);
  });

  it("computes transparent weighted components and dimensions from real stored evidence", () => {
    const summary = buildDashboardSummary({
      user: {
        name: "Prepared Candidate",
        email: "prep@example.com",
        skills: ["JavaScript", "SQL"],
        targetRole: "Backend Engineer",
        bio: "Backend developer",
      },
      interviews: [
        {
          _id: "iv1",
          domain: "Backend Engineering",
          isComplete: true,
          score: 80,
          report: {
            technicalKnowledge: 84,
            communicationClarity: 78,
            problemSolving: 82,
          },
        },
      ],
      resumes: [
        {
          _id: "r1",
          originalName: "resume.pdf",
          isActive: true,
          atsReport: { overallScore: 70 },
        },
      ],
      lessonProgress: [
        { languageId: "javascript", lessonId: "js-beg", completed: true },
        { languageId: "python", lessonId: "py-beg", completed: true },
      ],
      diagnostics: [{ domain: "Backend Engineering", score: 8, questionIds: new Array(10).fill(1) }],
      careerPlan: {
        roadmapMilestones: [{ status: "done" }, { status: "todo" }, { status: "todo" }],
      },
    });

    assert.equal(summary.readinessBreakdown.components.interviewPerformance.weightedContribution, 40);
    assert.equal(summary.readinessBreakdown.components.resumeReadiness.weightedContribution, 21);
    assert.equal(summary.readinessBreakdown.dimensions.technicalKnowledge, 84);
    assert.equal(summary.readinessBreakdown.dimensions.communicationClarity, 78);
    assert.equal(summary.readinessBreakdown.dimensions.problemSolving, 82);
    assert.equal(summary.readinessBreakdown.dimensions.diagnosticAptitude, 80);
    assert.equal(summary.readinessBreakdown.dimensions.completedLessonsCount, 2);
    assert.equal(summary.readinessBreakdown.tasksCompleted, 1);
    assert.equal(summary.readinessBreakdown.tasksPending, 2);
  });
});

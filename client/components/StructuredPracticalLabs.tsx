"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Star } from "lucide-react";
import { apiRequest } from "@/lib/api";

type LabSummary = {
  id: string;
  labType: string;
  domainId: string | null;
  title: string;
  objective: string;
  difficulty: string;
  tools: string[];
  status: "not_started" | "attempted" | "completed" | "mastered";
  completed: boolean;
  mastered: boolean;
  attempts: number;
  bestScore: number;
};

type LabDetail = LabSummary & {
  prerequisites: string;
  setup: string;
  instructions: string[];
  practicalTasks: string[];
  expectedResult: string;
  validation: {
    requiredConcepts: string[];
    hints: string[];
  };
  commonMistakes: string[];
  troubleshooting: Array<{ symptom: string; fix: string }>;
  challengeTask: string;
  finalAssessment: {
    question: string;
    options: string[];
    answerIndex: number;
  };
};

type LabValidationResult = {
  score: number;
  passed: boolean;
  status: string;
  attempts: number;
  bestScore: number;
  matchedConcepts: string[];
  missingConcepts: string[];
  finalAssessmentCorrect: boolean;
  hints: string[];
  feedback: string;
};

export default function StructuredPracticalLabs() {
  const [coreLabs, setCoreLabs] = useState<LabSummary[]>([]);
  const [domainLabs, setDomainLabs] = useState<LabSummary[]>([]);
  const [selectedLabId, setSelectedLabId] = useState("programming-lab");
  const [labDetail, setLabDetail] = useState<LabDetail | null>(null);
  const [search, setSearch] = useState("");
  const [submissionText, setSubmissionText] = useState("");
  const [challengeAttempt, setChallengeAttempt] = useState("");
  const [finalAnswerIndex, setFinalAnswerIndex] = useState<number | null>(null);
  const [result, setResult] = useState<LabValidationResult | null>(null);
  const [showHints, setShowHints] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadList = useCallback(async () => {
    try {
      const res = await apiRequest<{ coreLabs: LabSummary[]; domainLabs: LabSummary[] }>(
        "/api/learning-lab/labs"
      );
      setCoreLabs(res.coreLabs || []);
      setDomainLabs(res.domainLabs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in to load structured practical labs.");
    }
  }, []);

  const loadDetail = useCallback(async (labId: string) => {
    try {
      setLoading(true);
      setError("");
      const res = await apiRequest<{ lab: LabDetail }>(`/api/learning-lab/labs/${labId}`);
      setLabDetail(res.lab);
      setResult(null);
      setFinalAnswerIndex(null);
      setShowHints(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load lab details.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      void loadList();
      void loadDetail(selectedLabId);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [loadList, loadDetail, selectedLabId]);

  const handleSubmit = async () => {
    if (!labDetail) return;
    if (finalAnswerIndex === null) {
      setError("Select an option for the Final Assessment before submitting.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      const res = await apiRequest<LabValidationResult>(
        `/api/learning-lab/labs/${labDetail.id}/validate`,
        {
          method: "POST",
          body: {
            submissionText,
            challengeAttempt,
            finalAnswerIndex,
          },
        }
      );
      setResult(res);
      await loadList();
      await loadDetail(labDetail.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to validate submission.");
    } finally {
      setSubmitting(false);
    }
  };

  const allLabs = [...coreLabs, ...domainLabs].filter((l) =>
    !search.trim()
      ? true
      : l.title.toLowerCase().includes(search.toLowerCase()) ||
        l.labType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Practical Labs ({coreLabs.length + domainLabs.length})
        </h2>
        <input
          type="search"
          aria-label="Filter practical labs"
          placeholder="Search labs (SQL, security, AI...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <div className="mt-3 max-h-[560px] space-y-1 overflow-y-auto pr-1">
          {allLabs.map((lab) => (
            <button
              key={lab.id}
              type="button"
              onClick={() => setSelectedLabId(lab.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                selectedLabId === lab.id
                  ? "bg-blue-600 text-white"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              <span className="truncate">{lab.title}</span>
              <span className="ml-2 flex shrink-0 items-center text-[10px] opacity-80">
                {lab.mastered ? (
                  <Star size={12} strokeWidth={2.2} className="fill-current" aria-label="Mastered" />
                ) : lab.completed ? (
                  <Check size={12} strokeWidth={2.5} aria-label="Completed" />
                ) : lab.attempts > 0 ? (
                  `${lab.bestScore}%`
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className="space-y-4">
        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        {loading || !labDetail ? (
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {labDetail.labType} • Difficulty: {labDetail.difficulty} • Status: {labDetail.status.toUpperCase()}
                </p>
                <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                  {labDetail.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  <strong>Objective:</strong> {labDetail.objective}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/60">
                <p className="font-bold uppercase text-slate-500 dark:text-slate-400">Prerequisites, Tools & Setup</p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  <strong>Prerequisites:</strong> {labDetail.prerequisites}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  <strong>Tools:</strong> {labDetail.tools.join(", ")}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-300">
                  <strong>Setup:</strong> {labDetail.setup}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/60">
                <p className="font-bold uppercase text-slate-500 dark:text-slate-400">Instructions & Practical Tasks</p>
                <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
                  {labDetail.instructions.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                <ul className="mt-2 list-disc space-y-0.5 pl-4 font-medium text-slate-800 dark:text-slate-200">
                  {labDetail.practicalTasks.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-700">
                <p className="font-bold uppercase text-slate-500 dark:text-slate-400">Expected Result & Common Mistakes</p>
                <p className="mt-1 text-emerald-700 dark:text-emerald-300">
                  <strong>Expected Result:</strong> {labDetail.expectedResult}
                </p>
                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-slate-700 dark:text-slate-300">
                  {labDetail.commonMistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5 text-xs dark:border-slate-700">
                <p className="font-bold uppercase text-slate-500 dark:text-slate-400">Troubleshooting & Challenge Task</p>
                <ul className="mt-1 space-y-1 text-slate-700 dark:text-slate-300">
                  {labDetail.troubleshooting.map((tr, i) => (
                    <li key={i}>
                      <strong>{tr.symptom}:</strong> {tr.fix}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 font-medium text-indigo-700 dark:text-indigo-300">
                  Challenge Task: {labDetail.challengeTask}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Your Lab Submission (code, SQL, config, or implementation plan — validated safely without server execution):
              </label>
              <textarea
                rows={5}
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder="Write your solution covering the practical tasks and edge-case checks..."
                className="w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-slate-100 dark:border-slate-700"
              />

              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Optional Challenge Task Attempt (+10 bonus points):
              </label>
              <textarea
                rows={2}
                value={challengeAttempt}
                onChange={(e) => setChallengeAttempt(e.target.value)}
                placeholder="Describe or code your Challenge Task solution..."
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Final Assessment: {labDetail.finalAssessment.question}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {labDetail.finalAssessment.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFinalAnswerIndex(idx)}
                      className={`rounded-lg border px-3 py-1.5 text-xs ${
                        finalAnswerIndex === idx
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting ? "Validating..." : result ? "Retry & Validate Submission" : "Validate Lab Submission"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowHints((h) => !h)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  {showHints ? "Hide Hints" : "Show Hints"}
                </button>
              </div>

              {showHints && (
                <ul className="list-disc space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3 pl-7 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                  {labDetail.validation.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              )}

              {result && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    result.passed
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
                  }`}
                >
                  <p className="font-bold">
                    Score: {result.score}% • Status: {result.status.toUpperCase()} (Attempts: {result.attempts}, Best: {result.bestScore}%)
                  </p>
                  <p className="mt-1">{result.feedback}</p>
                  {result.missingConcepts.length > 0 && (
                    <p className="mt-1">Missing concepts: {result.missingConcepts.join(", ")}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

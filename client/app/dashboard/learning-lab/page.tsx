"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface LanguageSummary {
  id: string;
  name: string;
  stableVersion: string;
  lastReviewed: string;
  executionMode: "browser_sandbox" | "explain_only";
  docsUrl: string;
  totalLessons: number;
  completedCount: number;
}

interface LessonItem {
  id: string;
  level: "beginner" | "intermediate" | "advanced";
  title: string;
  concept: string;
  analogy: string;
  codeExample: string;
  lineByLine: string[];
  exercisePrompt: string;
  starterCode: string;
  expectedOutput: string;
  hint: string;
  solution: string;
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
  };
  completed?: boolean;
}

interface LanguageDetail extends LanguageSummary {
  lessons: LessonItem[];
}

export default function LearningLabPage() {
  const [languages, setLanguages] = useState<LanguageSummary[]>([]);
  const [selectedLangId, setSelectedLangId] = useState("javascript");
  const [detail, setDetail] = useState<LanguageDetail | null>(null);
  const [activeLevel, setActiveLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [code, setCode] = useState("");
  const [consoleOutput, setConsoleOutput] = useState("");
  const [tutorReply, setTutorReply] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [excelFormula, setExcelFormula] = useState("=SUM(A1:A3)");
  const [excelResult, setExcelResult] = useState<{ passed?: boolean; result?: unknown; feedback?: string } | null>(null);
  const [tab, setTab] = useState<"code" | "excel">("code");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCatalog = useCallback(async () => {
    try {
      const res = await apiRequest<{ languages: LanguageSummary[] }>("/api/learning-lab/languages");
      setLanguages(res.languages || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load language catalog.");
    }
  }, []);

  const loadLanguage = useCallback(async (langId: string) => {
    try {
      setLoading(true);
      setError("");
      const res = await apiRequest<{ language: LanguageDetail }>(`/api/learning-lab/languages/${langId}`);
      setDetail(res.language);
      const firstLesson =
        res.language.lessons.find((l) => l.level === activeLevel) || res.language.lessons[0];
      if (firstLesson) {
        setCode(firstLesson.starterCode);
      }
      setConsoleOutput("");
      setTutorReply("");
      setQuizChoice(null);
      setShowSolution(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load language lessons.");
    } finally {
      setLoading(false);
    }
  }, [activeLevel]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      void loadCatalog();
      void loadLanguage(selectedLangId);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [loadCatalog, loadLanguage, selectedLangId]);

  const currentLesson =
    detail?.lessons.find((l) => l.level === activeLevel) || detail?.lessons[0] || null;

  const handleSelectLevel = (lvl: "beginner" | "intermediate" | "advanced") => {
    setActiveLevel(lvl);
    const nextLesson = detail?.lessons.find((l) => l.level === lvl);
    if (nextLesson) setCode(nextLesson.starterCode);
    setConsoleOutput("");
    setTutorReply("");
    setQuizChoice(null);
    setShowSolution(false);
  };

  const runBrowserJs = () => {
    if (detail?.executionMode !== "browser_sandbox") {
      setConsoleOutput("Explain-Only Mode: This language is not executed on the server for security. Use the AI Tutor below to verify your code.");
      return;
    }
    const logs: string[] = [];
    const sandboxConsole = {
      log: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(" ")),
    };
    try {
      const fn = new Function("console", `"use strict";\n${code}`);
      fn(sandboxConsole);
      const output = logs.join("\n") || "(no console output)";
      setConsoleOutput(output);
    } catch (err) {
      setConsoleOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const askTutor = async (mode: "explain" | "error" | "hint" | "simpler") => {
    try {
      setTutorLoading(true);
      setTutorReply("");
      const res = await apiRequest<{ reply: string }>("/api/learning-lab/tutor", {
        method: "POST",
        body: {
          mode,
          language: detail?.name || selectedLangId,
          code,
          errorText: consoleOutput.startsWith("Error:") ? consoleOutput : "",
        },
      });
      setTutorReply(res.reply);
    } catch (err) {
      setTutorReply(err instanceof Error ? err.message : "AI Tutor unavailable right now.");
    } finally {
      setTutorLoading(false);
    }
  };

  const markComplete = async () => {
    if (!detail || !currentLesson) return;
    try {
      await apiRequest("/api/learning-lab/progress", {
        method: "POST",
        body: { languageId: detail.id, lessonId: currentLesson.id },
      });
      await loadCatalog();
      await loadLanguage(detail.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save progress.");
    }
  };

  const checkExcel = async () => {
    try {
      const res = await apiRequest<{ passed: boolean; result: unknown; feedback: string }>(
        "/api/learning-lab/excel/check",
        { method: "POST", body: { formula: excelFormula } }
      );
      setExcelResult(res);
    } catch (err) {
      setExcelResult({ passed: false, feedback: err instanceof Error ? err.message : "Error checking formula" });
    }
  };

  const downloadExcelCsv = () => {
    const csv = "Score_A,Score_B,Notes\n10,85,Sample row 1\n20,72,Sample row 2\n30,90,Sample row 3\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "excel-practice-sheet.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Career Roadmap Learning Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Learn programming languages and Excel formulas step by step with AI explanations (separate from mock interviews).
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab("code")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === "code"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              }`}
            >
              Programming Languages ({languages.length || 18})
            </button>
            <button
              type="button"
              onClick={() => setTab("excel")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === "excel"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              }`}
            >
              Excel Formula Lab
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {tab === "excel" ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              In-Browser Excel Formula Practice
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Sample cells: <code>A1=10</code>, <code>A2=20</code>, <code>A3=30</code>, <code>B1=85</code>.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <input
                type="text"
                aria-label="Excel formula"
                value={excelFormula}
                onChange={(e) => setExcelFormula(e.target.value)}
                className="min-w-[260px] flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => void checkExcel()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Check Formula
              </button>
              <button
                type="button"
                onClick={downloadExcelCsv}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Download Practice Sheet (.csv)
              </button>
            </div>
            {excelResult && (
              <div className={`mt-4 rounded-xl border p-3 text-sm ${excelResult.passed ? "border-green-200 bg-green-50 text-green-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-200" : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"}`}>
                {excelResult.result !== undefined && excelResult.result !== null && (
                  <p className="font-semibold">Result: {String(excelResult.result)}</p>
                )}
                <p>{excelResult.feedback}</p>
              </div>
            )}
          </section>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Languages (18)
              </h2>
              <div className="mt-3 max-h-[520px] space-y-1 overflow-y-auto pr-1">
                {languages.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setSelectedLangId(lang.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      selectedLangId === lang.id
                        ? "bg-indigo-600 text-white"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{lang.name}</span>
                    <span className="opacity-80">
                      {lang.completedCount}/{lang.totalLessons}
                    </span>
                  </button>
                ))}
              </div>
            </aside>

            <section className="space-y-5">
              {loading || !detail || !currentLesson ? (
                <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
              ) : (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                          {detail.name} — {currentLesson.title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Stable: {detail.stableVersion} • Reviewed: {detail.lastReviewed} •{" "}
                          {detail.executionMode === "browser_sandbox"
                            ? "Browser Sandbox Execution"
                            : "Explain-Only Mode (Safe)"}{" "}
                          •{" "}
                          <a
                            href={detail.docsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 underline dark:text-indigo-400"
                          >
                            Official Docs
                          </a>
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        {(["beginner", "intermediate", "advanced"] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => handleSelectLevel(lvl)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                              activeLevel === lvl
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                        <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                          Plain-Language Concept
                        </h3>
                        <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                          {currentLesson.concept}
                        </p>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                          <strong>Analogy:</strong> {currentLesson.analogy}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                        <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                          Line-by-Line Walkthrough
                        </h3>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                          {currentLesson.lineByLine.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Try It: {currentLesson.exercisePrompt}
                    </p>
                    <textarea
                      aria-label="Code editor"
                      rows={7}
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700"
                    />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={runBrowserJs}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        {detail.executionMode === "browser_sandbox" ? "Run in Browser" : "Check Mode"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCode(currentLesson.starterCode)}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => void askTutor("explain")}
                        disabled={tutorLoading}
                        className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        Explain Code
                      </button>
                      <button
                        type="button"
                        onClick={() => void askTutor("hint")}
                        disabled={tutorLoading}
                        className="rounded-xl border border-indigo-300 px-3 py-2 text-xs font-semibold text-indigo-700 dark:border-indigo-700 dark:text-indigo-300"
                      >
                        Give Hint
                      </button>
                      <button
                        type="button"
                        onClick={() => void askTutor("simpler")}
                        disabled={tutorLoading}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                      >
                        Make Simpler
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSolution((s) => !s)}
                        className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                      >
                        {showSolution ? "Hide Solution" : "Show Solution"}
                      </button>
                    </div>

                    {consoleOutput && (
                      <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-emerald-300">
                        {consoleOutput}
                      </pre>
                    )}

                    {tutorReply && (
                      <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs leading-relaxed text-indigo-950 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-200">
                        <strong>AI Tutor:</strong> {tutorReply}
                      </div>
                    )}

                    {showSolution && (
                      <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {currentLesson.solution}
                      </pre>
                    )}

                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Quick Quiz: {currentLesson.quiz.question}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {currentLesson.quiz.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setQuizChoice(idx)}
                            className={`rounded-lg border px-3 py-1.5 text-xs ${
                              quizChoice === idx
                                ? idx === currentLesson.quiz.answerIndex
                                  ? "border-green-500 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-200"
                                  : "border-red-500 bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-200"
                                : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {currentLesson.completed ? "✅ Completed" : "Not completed yet"}
                        </span>
                        <button
                          type="button"
                          onClick={() => void markComplete()}
                          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          {currentLesson.completed ? "Completed ✓" : "Mark Lesson Complete"}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}

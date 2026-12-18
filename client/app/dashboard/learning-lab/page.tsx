"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, CheckCircle2, Star } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { DomainLogo } from "@/components/DomainLogo";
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

type CurriculumLevelId =
  | "absolute-beginner"
  | "beginner"
  | "elementary"
  | "intermediate"
  | "upper-intermediate"
  | "advanced"
  | "expert";

const CURRICULUM_LEVEL_TABS: Array<{ id: CurriculumLevelId; label: string }> = [
  { id: "absolute-beginner", label: "1. Absolute Beginner" },
  { id: "beginner", label: "2. Beginner" },
  { id: "elementary", label: "3. Elementary" },
  { id: "intermediate", label: "4. Intermediate" },
  { id: "upper-intermediate", label: "5. Upper Intermediate" },
  { id: "advanced", label: "6. Advanced" },
  { id: "expert", label: "7. Expert" },
];

interface TerminologyItem {
  term: string;
  definition: string;
}

interface LessonItem {
  id: string;
  level: CurriculumLevelId;
  levelLabel?: string;
  title: string;
  concept: string;
  analogy: string;
  introduction?: string;
  simpleExplanation?: string;
  detailedExplanation?: string;
  terminology?: TerminologyItem[];
  practicalExamples?: Array<{
    title: string;
    code: string;
    explanation: string;
    expectedOutput: string;
  }>;
  executionInstructions?: string;
  codeExample: string;
  lineByLine: string[];
  exercisePrompt: string;
  practiceProblems?: string[];
  debuggingExercise?: {
    prompt: string;
    buggyApproach: string;
    diagnosisHint: string;
    fixSummary: string;
  };
  miniProject?: string;
  starterCode: string;
  expectedOutput: string;
  hint: string;
  solution: string;
  knowledgeChecks?: Array<{
    question: string;
    options: string[];
    answerIndex: number;
  }>;
  shortAnswerQuestion?: {
    prompt: string;
    expectedConcepts: string[];
    sampleAnswer: string;
  };
  status?: "not_started" | "attempted" | "completed" | "mastered";
  mastered?: boolean;
  attempts?: number;
  bestScore?: number;
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
  };
  prerequisites?: string;
  learningObjectives?: string[];
  commonMistakes?: string[];
  realWorldApplications?: string;
  summary?: string;
  nextLesson?: string;
  nextRecommendedAction?: string;
  completed?: boolean;
}

interface LanguageDetail extends LanguageSummary {
  lessons: LessonItem[];
}

interface DomainSummary {
  domainId: string;
  title: string;
  icon: string;
  description: string;
  category: string;
  totalModules: number;
  completedCount: number;
}

interface DomainModuleItem {
  id: string;
  level: CurriculumLevelId;
  levelLabel: string;
  order: number;
  title: string;
  topic: string;
  concept: string;
  analogy: string;
  terminology: TerminologyItem[];
  workedExample: string;
  practicalExamples?: Array<{
    level: string;
    title: string;
    scenario: string;
    expectedOutcome: string;
  }>;
  debuggingExercise?: {
    prompt: string;
    diagnosisHint: string;
    fixSummary: string;
  };
  miniProject?: string;
  summary?: string;
  nextLesson?: string;
  objectives: string[];
  commonMistakes: string[];
  exercisePrompt: string;
  prerequisites: string;
  nextRecommendedAction: string;
  completed: boolean;
  knowledgeChecks?: Array<{
    question: string;
    options: string[];
    answerIndex: number;
  }>;
  shortAnswerQuestion?: {
    prompt: string;
    expectedConcepts: string[];
    sampleAnswer: string;
  };
  status?: "not_started" | "attempted" | "completed" | "mastered";
  mastered?: boolean;
  attempts?: number;
  bestScore?: number;
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
  };
}

interface DomainDetail {
  domainId: string;
  title: string;
  icon: string;
  description: string;
  category: string;
  focus: string;
  topics: string[];
  completedCount: number;
  totalModules: number;
  nextModuleId: string | null;
  modules: DomainModuleItem[];
}

export default function LearningLabPage() {
  const [languages, setLanguages] = useState<LanguageSummary[]>([]);
  const [selectedLangId, setSelectedLangId] = useState("javascript");
  const [detail, setDetail] = useState<LanguageDetail | null>(null);
  const [activeLevel, setActiveLevel] = useState<CurriculumLevelId>("absolute-beginner");
  const [domainList, setDomainList] = useState<DomainSummary[]>([]);
  const [domainSearch, setDomainSearch] = useState("");
  const [selectedDomainId, setSelectedDomainId] = useState("python");
  const [domainDetail, setDomainDetail] = useState<DomainDetail | null>(null);
  const [domainLevel, setDomainLevel] = useState<CurriculumLevelId>("absolute-beginner");
  const [domainQuizChoice, setDomainQuizChoice] = useState<number | null>(null);
  const [domainTutorReply, setDomainTutorReply] = useState("");
  const [domainTutorLoading, setDomainTutorLoading] = useState(false);
  const [domainMcqAnswers, setDomainMcqAnswers] = useState<Record<number, number>>({});
  const [domainShortAnswer, setDomainShortAnswer] = useState("");
  const [domainAssessmentResult, setDomainAssessmentResult] = useState<{
    overallScore: number;
    status: string;
    mcqResults: Array<{ question: string; correct: boolean; explanation: string }>;
    shortAnswerResult: {
      score: number;
      matchedConcepts: string[];
      missingConcepts: string[];
      howToImprove: string;
    };
    recommendedRevision: string[];
  } | null>(null);
  const [domainAssessing, setDomainAssessing] = useState(false);
  const [domainLoading, setDomainLoading] = useState(false);
  const [code, setCode] = useState("");
  const [consoleOutput, setConsoleOutput] = useState("");
  const [tutorReply, setTutorReply] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [shortAnswer, setShortAnswer] = useState("");
  const [assessmentResult, setAssessmentResult] = useState<{
    overallScore: number;
    status: string;
    mcqResults: Array<{ question: string; correct: boolean; explanation: string }>;
    shortAnswerResult: {
      score: number;
      matchedConcepts: string[];
      missingConcepts: string[];
      howToImprove: string;
    };
    recommendedRevision: string[];
  } | null>(null);
  const [assessing, setAssessing] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [excelFormula, setExcelFormula] = useState("=SUM(A1:A3)");
  const [excelResult, setExcelResult] = useState<{ passed?: boolean; result?: unknown; feedback?: string } | null>(null);
  const [tab, setTab] = useState<"code" | "domains" | "excel">("code");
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

  const loadDomainList = useCallback(async () => {
    try {
      const res = await apiRequest<{ domains: DomainSummary[] }>("/api/learning-lab/domains");
      setDomainList(res.domains || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load domain curricula.");
    }
  }, []);

  const loadDomainDetail = useCallback(async (domId: string) => {
    try {
      setDomainLoading(true);
      setError("");
      const res = await apiRequest<{ curriculum: DomainDetail }>(`/api/learning-lab/domains/${domId}`);
      setDomainDetail(res.curriculum);
      setDomainQuizChoice(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load domain curriculum.");
    } finally {
      setDomainLoading(false);
    }
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      void loadCatalog();
      void loadLanguage(selectedLangId);
      void loadDomainList();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [loadCatalog, loadLanguage, loadDomainList, selectedLangId]);

  useEffect(() => {
    if (tab !== "domains") return;
    const rafId = window.requestAnimationFrame(() => {
      void loadDomainDetail(selectedDomainId);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [tab, selectedDomainId, loadDomainDetail]);

  const currentLesson =
    detail?.lessons.find((l) => l.level === activeLevel) || detail?.lessons[0] || null;

  const currentDomainModule =
    domainDetail?.modules.find((m) => m.level === domainLevel) || domainDetail?.modules[0] || null;

  const handleSelectLevel = (lvl: CurriculumLevelId) => {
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

  const quizPassed =
    Boolean(currentLesson) &&
    quizChoice !== null &&
    quizChoice === currentLesson?.quiz.answerIndex;

  const markComplete = async () => {
    if (!detail || !currentLesson) return;
    if (!quizPassed) {
      setError("Pass the Quick Quiz below before marking this lesson complete.");
      return;
    }
    try {
      setError("");
      await apiRequest("/api/learning-lab/progress", {
        method: "POST",
        body: {
          languageId: detail.id,
          lessonId: currentLesson.id,
          quizAnswerIndex: quizChoice,
          requireAssessment: true,
        },
      });
      await loadCatalog();
      await loadLanguage(detail.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save progress.");
    }
  };

  const domainQuizPassed =
    Boolean(currentDomainModule) &&
    domainQuizChoice !== null &&
    domainQuizChoice === currentDomainModule?.quiz.answerIndex;

  const markDomainModuleComplete = async () => {
    if (!domainDetail || !currentDomainModule) return;
    if (!domainQuizPassed) {
      setError("Pass the module Knowledge Check before marking it complete.");
      return;
    }
    try {
      setError("");
      await apiRequest("/api/learning-lab/domains/progress", {
        method: "POST",
        body: {
          domainId: domainDetail.domainId,
          moduleId: currentDomainModule.id,
          quizAnswerIndex: domainQuizChoice,
        },
      });
      await loadDomainList();
      await loadDomainDetail(domainDetail.domainId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save domain progress.");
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
              onClick={() => setTab("domains")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === "domains"
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              }`}
            >
              Domain Curricula ({domainList.length || 50})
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

        {tab === "domains" ? (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Career Domains ({domainList.length || 50})
              </h2>
              <input
                type="search"
                aria-label="Filter career domains"
                placeholder="Search 50 domains..."
                value={domainSearch}
                onChange={(e) => setDomainSearch(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <div className="mt-3 max-h-[540px] space-y-1 overflow-y-auto pr-1">
                {domainList
                  .filter((d) =>
                    !domainSearch.trim()
                      ? true
                      : d.title.toLowerCase().includes(domainSearch.toLowerCase()) ||
                        d.category.toLowerCase().includes(domainSearch.toLowerCase())
                  )
                  .map((d) => (
                    <button
                      key={d.domainId}
                      type="button"
                      onClick={() => setSelectedDomainId(d.domainId)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                        selectedDomainId === d.domainId
                          ? "bg-indigo-600 text-white"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <DomainLogo domainId={d.domainId} size="xs" />
                        <span className="truncate">{d.title}</span>
                      </span>
                      <span className="ml-2 shrink-0 opacity-80">
                        {d.completedCount}/{d.totalModules}
                      </span>
                    </button>
                  ))}
              </div>
            </aside>

            <section className="space-y-5">
              {domainLoading || !domainDetail || !currentDomainModule ? (
                <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {domainDetail.category} • {domainDetail.completedCount}/{domainDetail.totalModules} Levels Complete
                      </p>
                      <h2 className="mt-1 flex items-center gap-2.5 text-xl font-bold text-slate-900 dark:text-slate-100">
                        <DomainLogo domainId={domainDetail.domainId} size="sm" />
                        <span>{domainDetail.title} — {currentDomainModule.title}</span>
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Focus: {domainDetail.focus}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {CURRICULUM_LEVEL_TABS.map((lvl) => {
                      const mod = domainDetail.modules.find((m) => m.level === lvl.id);
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => {
                            setDomainLevel(lvl.id);
                            setDomainQuizChoice(null);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                            domainLevel === lvl.id
                              ? "bg-indigo-600 text-white"
                              : mod?.completed
                                ? "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {lvl.label}
                          {mod?.completed && <Check size={12} strokeWidth={2.5} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                      <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        Core Concept & Topic ({currentDomainModule.topic})
                      </h3>
                      <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                        {currentDomainModule.concept}
                      </p>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                        <strong>Analogy:</strong> {currentDomainModule.analogy}
                      </p>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                        <strong>Prerequisites:</strong> {currentDomainModule.prerequisites}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                      <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        Key Terminology & Worked Example
                      </h3>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {currentDomainModule.terminology.map((t, idx) => (
                          <li key={idx}>
                            <strong>{t.term}:</strong> {t.definition}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <strong>Worked Example:</strong> {currentDomainModule.workedExample}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-800/40">
                      <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        Objectives & Guided Exercise
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                        {currentDomainModule.objectives.map((obj, idx) => (
                          <li key={idx}>{obj}</li>
                        ))}
                      </ul>
                      <p className="mt-2 text-xs font-medium text-slate-800 dark:text-slate-200">
                        Exercise: {currentDomainModule.exercisePrompt}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-800/40">
                      <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        Common Mistakes & What To Study Next
                      </h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                        {currentDomainModule.commonMistakes.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                      <p className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        Next: {currentDomainModule.nextRecommendedAction}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Knowledge Check (required to complete): {currentDomainModule.quiz.question}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {currentDomainModule.quiz.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setDomainQuizChoice(idx)}
                          className={`rounded-lg border px-3 py-1.5 text-xs ${
                            domainQuizChoice === idx
                              ? idx === currentDomainModule.quiz.answerIndex
                                ? "border-green-500 bg-green-50 text-green-800 dark:bg-green-950/40 dark:text-green-200"
                                : "border-red-500 bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-200"
                              : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {currentDomainModule.mastered ? (
                          <>
                            <Star size={13} className="fill-amber-500 text-amber-500" aria-hidden="true" />
                            {`Mastered (Best: ${currentDomainModule.bestScore || 100}%)`}
                          </>
                        ) : currentDomainModule.completed ? (
                          <>
                            <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
                            {`Module verified & completed (Best: ${currentDomainModule.bestScore || 70}%)`}
                          </>
                        ) : domainQuizPassed ? (
                          "Quiz passed — ready to mark complete"
                        ) : (
                          "Select the correct answer above to unlock completion"
                        )}
                      </span>
                      <button
                        type="button"
                        disabled={!domainQuizPassed}
                        onClick={() => void markDomainModuleComplete()}
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {currentDomainModule.completed ? (
                          <>
                            Completed
                            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                          </>
                        ) : (
                          "Verify & Mark Complete"
                        )}
                      </button>
                    </div>
                  </div>

                  {currentDomainModule.practicalExamples?.length ? (
                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                      <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                        5-Tier Practical Examples ({currentDomainModule.practicalExamples.length})
                      </h3>
                      <div className="mt-2 grid gap-3 md:grid-cols-2">
                        {currentDomainModule.practicalExamples.map((ex, eIdx) => (
                          <div key={eIdx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/40">
                            <p className="font-bold text-slate-800 dark:text-slate-200">{ex.title}</p>
                            <p className="mt-1 text-slate-700 dark:text-slate-300">{ex.scenario}</p>
                            <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                              <strong>Expected:</strong> {ex.expectedOutcome}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {(currentDomainModule.debuggingExercise || currentDomainModule.miniProject) && (
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {currentDomainModule.debuggingExercise && (
                        <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 text-xs dark:border-amber-900/50 dark:bg-amber-950/20">
                          <p className="font-bold uppercase text-amber-800 dark:text-amber-300">Debugging Scenario</p>
                          <p className="mt-1 text-slate-700 dark:text-slate-300">{currentDomainModule.debuggingExercise.prompt}</p>
                          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                            <strong>Hint:</strong> {currentDomainModule.debuggingExercise.diagnosisHint}
                          </p>
                        </div>
                      )}
                      {currentDomainModule.miniProject && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-800/40">
                          <p className="font-bold uppercase text-slate-500 dark:text-slate-400">Mini-Project & Summary</p>
                          <p className="mt-1 text-slate-700 dark:text-slate-300">{currentDomainModule.miniProject}</p>
                          {currentDomainModule.summary && (
                            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">{currentDomainModule.summary}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-5 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase text-indigo-800 dark:text-indigo-300">
                        AI Domain Tutor (Learn From Scratch or Deep Dive)
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {([
                          ["beginner", "Teach From Scratch"],
                          ["intermediate", "Practical Example"],
                          ["advanced", "Advanced Trade-Offs"],
                        ] as const).map(([dMode, label]) => (
                          <button
                            key={dMode}
                            type="button"
                            disabled={domainTutorLoading}
                            onClick={async () => {
                              try {
                                setDomainTutorLoading(true);
                                setDomainTutorReply("");
                                const res = await apiRequest<{ reply: string; source: string }>("/api/assistant/chat", {
                                  method: "POST",
                                  body: {
                                    message: `Teach me "${currentDomainModule.topic}" in ${domainDetail.title} at a ${dMode} level with an example and common mistake.`,
                                    depth: dMode,
                                    pageContext: "/dashboard/learning-lab",
                                    learningContext: { trackId: domainDetail.domainId, topic: currentDomainModule.topic },
                                  },
                                });
                                setDomainTutorReply(res.reply);
                              } catch (err) {
                                setDomainTutorReply(err instanceof Error ? err.message : "AI Tutor unavailable.");
                              } finally {
                                setDomainTutorLoading(false);
                              }
                            }}
                            className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {domainTutorLoading && (
                      <p className="mt-2 text-xs text-indigo-700 dark:text-indigo-300">Preparing explanation...</p>
                    )}
                    {domainTutorReply && (
                      <p className="mt-2 whitespace-pre-wrap rounded-lg border border-indigo-200 bg-white p-3 text-xs text-slate-800 dark:border-indigo-800 dark:bg-slate-900 dark:text-slate-200">
                        {domainTutorReply}
                      </p>
                    )}
                  </div>

                  {currentDomainModule.shortAnswerQuestion && (
                    <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                      <h4 className="text-xs font-bold uppercase text-emerald-800 dark:text-emerald-300">
                        Full Module Mastery Assessment (Objective + Short Answer)
                      </h4>
                      {currentDomainModule.knowledgeChecks?.map((kc, qIdx) => (
                        <div key={qIdx} className="mt-2.5">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            Q{qIdx + 1}. {kc.question}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {kc.options.map((opt, oIdx) => (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setDomainMcqAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                                className={`rounded-lg border px-2.5 py-1 text-xs ${
                                  domainMcqAnswers[qIdx] === oIdx
                                    ? "border-indigo-600 bg-indigo-600 text-white"
                                    : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <label className="mt-3 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Short Answer: {currentDomainModule.shortAnswerQuestion.prompt}
                      </label>
                      <textarea
                        rows={3}
                        value={domainShortAnswer}
                        onChange={(e) => setDomainShortAnswer(e.target.value)}
                        placeholder="Write 1–3 sentences explaining the topic, tool usage, and verification..."
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        disabled={domainAssessing}
                        onClick={async () => {
                          const checks = currentDomainModule.knowledgeChecks || [currentDomainModule.quiz];
                          const answersArr = checks.map((_, idx) => domainMcqAnswers[idx] ?? -1);
                          if (answersArr.some((a) => a < 0)) {
                            setError("Please answer all knowledge check questions above.");
                            return;
                          }
                          try {
                            setDomainAssessing(true);
                            setError("");
                            const res = await apiRequest<typeof domainAssessmentResult>("/api/learning-lab/assess", {
                              method: "POST",
                              body: {
                                trackType: "domain",
                                trackId: domainDetail.domainId,
                                itemId: currentDomainModule.id,
                                mcqAnswers: answersArr,
                                shortAnswer: domainShortAnswer,
                              },
                            });
                            setDomainAssessmentResult(res);
                            await loadDomainList();
                            await loadDomainDetail(domainDetail.domainId);
                          } catch (err) {
                            setError(err instanceof Error ? err.message : "Module assessment failed.");
                          } finally {
                            setDomainAssessing(false);
                          }
                        }}
                        className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {domainAssessing ? "Evaluating..." : "Submit Module Mastery Assessment"}
                      </button>
                      {domainAssessmentResult && (
                        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
                          <p className="font-bold text-slate-900 dark:text-slate-100">
                            Score: {domainAssessmentResult.overallScore}% — Status: {domainAssessmentResult.status.toUpperCase()}
                          </p>
                          <p className="mt-1 text-slate-700 dark:text-slate-300">
                            {domainAssessmentResult.shortAnswerResult.howToImprove}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        ) : tab === "excel" ? (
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
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {CURRICULUM_LEVEL_TABS.map((lvl) => {
                          const lessonForLevel = detail.lessons.find((l) => l.level === lvl.id);
                          return (
                            <button
                              key={lvl.id}
                              type="button"
                              onClick={() => handleSelectLevel(lvl.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                                activeLevel === lvl.id
                                  ? "bg-indigo-600 text-white"
                                  : lessonForLevel?.completed
                                    ? "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                    : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                              }`}
                            >
                              {lvl.label}
                              {lessonForLevel?.completed && <Check size={12} strokeWidth={2.5} aria-hidden="true" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                        <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                          Introduction & Simple Explanation
                        </h3>
                        <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                          {currentLesson.introduction || currentLesson.concept}
                        </p>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                          <strong>Simple Analogy:</strong> {currentLesson.simpleExplanation || currentLesson.analogy}
                        </p>
                        {currentLesson.detailedExplanation && (
                          <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                            <strong>Deep Dive:</strong> {currentLesson.detailedExplanation}
                          </p>
                        )}
                        {currentLesson.prerequisites && (
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                            <strong>Prerequisites:</strong> {currentLesson.prerequisites}
                          </p>
                        )}
                      </div>
                      <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
                        <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                          Important Terminology & Line-by-Line
                        </h3>
                        {currentLesson.terminology?.length ? (
                          <ul className="mt-1.5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                            {currentLesson.terminology.map((t, i) => (
                              <li key={i}>
                                <strong>{t.term}:</strong> {t.definition}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                          {currentLesson.lineByLine.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                        {currentLesson.executionInstructions && (
                          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <strong>How to Run:</strong> {currentLesson.executionInstructions}
                          </p>
                        )}
                      </div>
                    </div>

                    {currentLesson.practicalExamples?.length ? (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {currentLesson.practicalExamples.map((ex, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-800/40"
                          >
                            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                              {ex.title}
                            </h3>
                            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                              {ex.code}
                            </pre>
                            <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
                              {ex.explanation}
                            </p>
                            <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                              <strong>Expected Output:</strong> {ex.expectedOutput}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {(currentLesson.debuggingExercise || currentLesson.miniProject || currentLesson.summary) ? (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {currentLesson.debuggingExercise && (
                          <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                            <h3 className="text-xs font-bold uppercase text-amber-800 dark:text-amber-300">
                              Debugging Exercise & Practice Problems
                            </h3>
                            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                              {currentLesson.debuggingExercise.prompt}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                              <strong>Hint:</strong> {currentLesson.debuggingExercise.diagnosisHint}
                            </p>
                            {currentLesson.practiceProblems?.length ? (
                              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                                {currentLesson.practiceProblems.map((prob, pIdx) => (
                                  <li key={pIdx}>{prob}</li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                        )}
                        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-800/40">
                          <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                            Mini-Project & Summary
                          </h3>
                          {currentLesson.miniProject && (
                            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                              {currentLesson.miniProject}
                            </p>
                          )}
                          {currentLesson.summary && (
                            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                              {currentLesson.summary}
                            </p>
                          )}
                          {(currentLesson.nextLesson || currentLesson.nextRecommendedAction) && (
                            <p className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                              Next Lesson: {currentLesson.nextLesson || currentLesson.nextRecommendedAction}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : null}

                    {(currentLesson.learningObjectives?.length || currentLesson.commonMistakes?.length) ? (
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {currentLesson.learningObjectives?.length ? (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-800/40">
                            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                              Learning Objectives & Real-World Use
                            </h3>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                              {currentLesson.learningObjectives.map((obj, idx) => (
                                <li key={idx}>{obj}</li>
                              ))}
                            </ul>
                            {currentLesson.realWorldApplications && (
                              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                                <strong>Real-World:</strong> {currentLesson.realWorldApplications}
                              </p>
                            )}
                          </div>
                        ) : null}
                        {currentLesson.commonMistakes?.length ? (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-800/40">
                            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                              Common Mistakes & Next Step
                            </h3>
                            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                              {currentLesson.commonMistakes.map((m, idx) => (
                                <li key={idx}>{m}</li>
                              ))}
                            </ul>
                            {currentLesson.nextRecommendedAction && (
                              <p className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                Next: {currentLesson.nextRecommendedAction}
                              </p>
                            )}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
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
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          {currentLesson.mastered ? (
                            <>
                              <Star size={13} className="fill-amber-500 text-amber-500" aria-hidden="true" />
                              {`Mastered (Best: ${currentLesson.bestScore || 100}%)`}
                            </>
                          ) : currentLesson.completed ? (
                            <>
                              <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
                              {`Completed (Best: ${currentLesson.bestScore || 70}%)`}
                            </>
                          ) : currentLesson.status === "attempted" ? (
                            `Attempted (${currentLesson.attempts || 1}x, Best: ${currentLesson.bestScore || 0}%)`
                          ) : quizPassed ? (
                            "Quiz passed — ready to mark complete"
                          ) : (
                            "Pass the Quick Quiz above to unlock completion"
                          )}
                        </span>
                        <button
                          type="button"
                          disabled={!quizPassed}
                          onClick={() => void markComplete()}
                          className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {currentLesson.completed ? (
                            <>
                              Completed
                              <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                            </>
                          ) : (
                            "Verify & Mark Complete"
                          )}
                        </button>
                      </div>

                      {currentLesson.shortAnswerQuestion && (
                        <div className="mt-5 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
                          <h4 className="text-xs font-bold uppercase text-indigo-800 dark:text-indigo-300">
                            Full Mastery Assessment (Objective + Short Answer)
                          </h4>
                          {currentLesson.knowledgeChecks?.map((kc, qIdx) => (
                            <div key={qIdx} className="mt-3">
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                Q{qIdx + 1}. {kc.question}
                              </p>
                              <div className="mt-1.5 flex flex-wrap gap-2">
                                {kc.options.map((opt, oIdx) => (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() =>
                                      setMcqAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                    }
                                    className={`rounded-lg border px-2.5 py-1 text-xs ${
                                      mcqAnswers[qIdx] === oIdx
                                        ? "border-indigo-600 bg-indigo-600 text-white"
                                        : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}

                          <label className="mt-3 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                            Short Answer: {currentLesson.shortAnswerQuestion.prompt}
                          </label>
                          <textarea
                            rows={3}
                            value={shortAnswer}
                            onChange={(e) => setShortAnswer(e.target.value)}
                            placeholder="Write 1–3 sentences explaining the concept and edge-case verification..."
                            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                          />
                          <button
                            type="button"
                            disabled={assessing}
                            onClick={async () => {
                              if (!detail || !currentLesson) return;
                              const checks = currentLesson.knowledgeChecks || [currentLesson.quiz];
                              const answersArr = checks.map((_, idx) => mcqAnswers[idx] ?? -1);
                              if (answersArr.some((a) => a < 0)) {
                                setError("Please answer all knowledge check questions above.");
                                return;
                              }
                              try {
                                setAssessing(true);
                                setError("");
                                const res = await apiRequest<typeof assessmentResult>("/api/learning-lab/assess", {
                                  method: "POST",
                                  body: {
                                    trackType: "language",
                                    trackId: detail.id,
                                    itemId: currentLesson.id,
                                    mcqAnswers: answersArr,
                                    shortAnswer,
                                  },
                                });
                                setAssessmentResult(res);
                                await loadCatalog();
                                await loadLanguage(detail.id);
                              } catch (err) {
                                setError(err instanceof Error ? err.message : "Assessment failed.");
                              } finally {
                                setAssessing(false);
                              }
                            }}
                            className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {assessing ? "Evaluating..." : "Submit Mastery Assessment"}
                          </button>

                          {assessmentResult && (
                            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
                              <p className="font-bold text-slate-900 dark:text-slate-100">
                                Score: {assessmentResult.overallScore}% — Status: {assessmentResult.status.toUpperCase()}
                              </p>
                              <ul className="mt-1.5 space-y-1 text-slate-700 dark:text-slate-300">
                                {assessmentResult.mcqResults.map((r, i) => (
                                  <li key={i}>{r.explanation}</li>
                                ))}
                              </ul>
                              <p className="mt-1.5 text-slate-700 dark:text-slate-300">
                                <strong>Short Answer ({assessmentResult.shortAnswerResult.score}%):</strong>{" "}
                                {assessmentResult.shortAnswerResult.howToImprove}
                              </p>
                              {assessmentResult.recommendedRevision.length > 0 && (
                                <p className="mt-1 text-amber-700 dark:text-amber-300">
                                  <strong>Revision:</strong> {assessmentResult.recommendedRevision.join(" • ")}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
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

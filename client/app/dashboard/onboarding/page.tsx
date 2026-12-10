"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import { DOMAINS } from "@/lib/domains";

export default function OnboardingAndDiagnosticPage() {
  const [goal, setGoal] = useState("first job");
  const [selectedDomains, setSelectedDomains] = useState<string[]>(["fullstack"]);
  const [weeklyHours, setWeeklyHours] = useState("4-7h");
  const [savedNotice, setSavedNotice] = useState("");

  // Diagnostic state
  const [diagDomain, setDiagDomain] = useState("javascript");
  const [diagId, setDiagId] = useState("");
  const [diagQuestions, setDiagQuestions] = useState<Array<{ id: number; level: string; text: string }>>([]);
  const [diagScore, setDiagScore] = useState(5);
  const [diagResult, setDiagResult] = useState<{ suggestedLevel: string; ruleTable: string } | null>(null);

  const loadOnboarding = useCallback(async () => {
    const res = await apiRequest<{ onboarding: { goal?: string; domains?: string[]; weeklyHours?: string } }>("/api/part-d/onboarding");
    if (res.onboarding?.goal) setGoal(res.onboarding.goal);
    if (res.onboarding?.domains?.length) setSelectedDomains(res.onboarding.domains);
    if (res.onboarding?.weeklyHours) setWeeklyHours(res.onboarding.weeklyHours);
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadOnboarding());
    return () => window.cancelAnimationFrame(id);
  }, [loadOnboarding]);

  const toggleDomain = (id: string) => {
    setSelectedDomains((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const completeSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest("/api/part-d/onboarding/complete", {
      method: "POST",
      body: { goal, domains: selectedDomains, weeklyHours },
    });
    setSavedNotice("Personalisation saved! Your dashboard will use these preferences.");
  };

  const startDiag = async () => {
    const res = await apiRequest<{ diagnosticId: string; questions: Array<{ id: number; level: string; text: string }> }>(
      "/api/part-d/diagnostics/start",
      { method: "POST", body: { domain: diagDomain } }
    );
    setDiagId(res.diagnosticId);
    setDiagQuestions(res.questions || []);
    setDiagResult(null);
  };

  const finishDiag = async () => {
    if (!diagId) return;
    const res = await apiRequest<{ suggestedLevel: string; ruleTable: string }>(
      `/api/part-d/diagnostics/${diagId}/finish`,
      { method: "POST", body: { correctCount: diagScore } }
    );
    setDiagResult(res);
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Onboarding & Personalisation</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Optional setup to tailor your practice suggestions (never blocks access).</p>

          <form onSubmit={(e) => void completeSetup(e)} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Preparing For
                <select value={goal} onChange={(e) => setGoal(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950">
                  <option value="internship">Internship</option>
                  <option value="first job">First Job</option>
                  <option value="job switch">Job Switch</option>
                  <option value="higher studies">Higher Studies</option>
                  <option value="skill learning">Skill Learning</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Weekly Practice Time
                <select value={weeklyHours} onChange={(e) => setWeeklyHours(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950">
                  <option value="1-3h">1–3 hours</option>
                  <option value="4-7h">4–7 hours</option>
                  <option value="8-14h">8–14 hours</option>
                  <option value="15h+">15+ hours</option>
                </select>
              </label>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Pick up to 3 Domains ({selectedDomains.length}/3)</p>
              <div className="mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
                {DOMAINS.slice(0, 20).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDomain(d.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedDomains.includes(d.id)
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {d.title}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
              Save Preferences
            </button>
            {savedNotice && <p className="text-xs text-emerald-600 dark:text-emerald-400">{savedNotice}</p>}
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Diagnostic Level Check (10 Questions)</h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Suggests a starting practice level only — not an employability or readiness prediction.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <select aria-label="Diagnostic domain" value={diagDomain} onChange={(e) => setDiagDomain(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950">
              {DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
            </select>
            <button type="button" onClick={() => void startDiag()} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
              Start 10-Question Check
            </button>
          </div>

          {diagQuestions.length > 0 && (
            <div className="mt-4 space-y-2">
              <ol className="list-decimal space-y-1.5 pl-5 text-xs text-slate-700 dark:text-slate-300">
                {diagQuestions.map((q) => <li key={q.id}><strong>[{q.level}]</strong> {q.text}</li>)}
              </ol>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="text-xs">Self-checked score (0–10):
                  <input type="number" min={0} max={10} value={diagScore} onChange={(e) => setDiagScore(Number(e.target.value))} className="ml-2 w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950" />
                </label>
                <button type="button" onClick={() => void finishDiag()} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">
                  Get Suggested Level
                </button>
              </div>
            </div>
          )}

          {diagResult && (
            <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
              Suggested Starting Level: <strong className="uppercase">{diagResult.suggestedLevel}</strong> ({diagResult.ruleTable})
            </div>
          )}
        </section>
      </main>
    </ProtectedRoute>
  );
}

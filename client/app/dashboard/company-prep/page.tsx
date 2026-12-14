"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface PrepPlan {
  _id: string;
  company: string;
  targetRole: string;
  experienceLevel: string;
  interviewType: string;
  focusAreas: string[];
  sampleQuestions: string[];
  sourceNote: string;
  createdAt: string;
}

export default function CompanyPrepPage() {
  const [plans, setPlans] = useState<PrepPlan[]>([]);
  const [company, setCompany] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("intermediate");
  const [interviewType, setInterviewType] = useState("mixed");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadPlans = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ plans: PrepPlan[] }>("/api/workspace/company-prep");
      setPlans(res.plans || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load prep plans.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadPlans());
    return () => window.cancelAnimationFrame(id);
  }, [loadPlans]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !company.trim() || !targetRole.trim()) return;
    try {
      setSaving(true);
      setError("");
      await apiRequest("/api/workspace/company-prep", {
        method: "POST",
        body: { company: company.trim(), targetRole: targetRole.trim(), experienceLevel, interviewType },
      });
      setCompany("");
      setTargetRole("");
      await loadPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to generate prep plan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Company-Specific Interview Preparation
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Generate and save structured role-based prep plans. AI-generated questions are practice prompts, not leaked or official questions.
        </p>

        <form onSubmit={(e) => void handleCreate(e)} className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-900">
          <input
            type="text"
            placeholder="Company (e.g. Stripe)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="text"
            placeholder="Target Role (e.g. Backend)"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            required
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <select
            aria-label="Experience level"
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <select
            aria-label="Interview type"
            value={interviewType}
            onChange={(e) => setInterviewType(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="mixed">Mixed</option>
            <option value="technical">Technical</option>
            <option value="coding">Coding</option>
            <option value="hr">HR / Behavioral</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Generating..." : "Create Prep Plan"}
          </button>
        </form>

        {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">{error}</div>}

        <section className="mt-6 space-y-4">
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ) : plans.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No saved company prep plans yet. Create one above!
            </div>
          ) : (
            plans.map((p) => (
              <article key={p._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {p.company} — {p.targetRole}
                  </h2>
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-[11px] font-semibold capitalize text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {p.experienceLevel} • {p.interviewType}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{p.sourceNote}</p>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Focus Areas</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                      {p.focusAreas.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Practice Prompts</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                      {p.sampleQuestions.map((q, i) => <li key={i}>{q}</li>)}
                    </ul>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </ProtectedRoute>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface MasteryRow {
  topic: string;
  attempts: number;
  rawMastery: number;
  decayedMastery: number;
  confidence: number;
  band: string;
}

export default function MasteryAndMatcherPage() {
  const [mastery, setMastery] = useState<MasteryRow[]>([]);
  const [formula, setFormula] = useState("");
  const [jdText, setJdText] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [matchResult, setMatchResult] = useState<{ coveragePct: number; tfidfCosine: number; overallMatch: number; matched: string[]; missing: string[]; honestyNotice: string } | null>(null);
  const [error, setError] = useState("");

  const loadMastery = useCallback(async () => {
    const res = await apiRequest<{ mastery: MasteryRow[]; formula: string }>("/api/part-e/mastery");
    setMastery(res.mastery || []);
    setFormula(res.formula || "");
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadMastery());
    return () => window.cancelAnimationFrame(id);
  }, [loadMastery]);

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError("");
      const res = await apiRequest<{ match: typeof matchResult }>("/api/part-e/match", {
        method: "POST",
        body: { jdText, resumeText },
      });
      setMatchResult(res.match);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to match JD.");
    }
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        <section>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Transparent Topic Mastery</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formula}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mastery.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">Complete an interview to compute topic mastery.</p>
            ) : (
              mastery.map((m) => (
                <div key={m.topic} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{m.topic}</h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">Band: <strong>{m.band}</strong> ({m.decayedMastery}%)</p>
                  <p className="text-[11px] text-slate-500">Attempts: {m.attempts} • Confidence: {m.confidence}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Resume vs. Job Description Matcher</h2>
          <form onSubmit={(e) => void handleMatch(e)} className="mt-4 space-y-3">
            <textarea rows={3} placeholder="Paste Job Description (20–15,000 chars)" value={jdText} onChange={(e) => setJdText(e.target.value)} required className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            <textarea rows={2} placeholder="Optional: paste resume text (or leave blank to use your active uploaded resume)" value={resumeText} onChange={(e) => setResumeText(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">Compare Resume & JD</button>
          </form>
          {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
          {matchResult && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800">
              <p className="font-bold">Overall Match: {matchResult.overallMatch}% (Keyword Coverage: {matchResult.coveragePct}%, TF-IDF Cosine: {matchResult.tfidfCosine})</p>
              <p className="mt-1">Matched: {matchResult.matched.join(", ") || "None"}</p>
              <p className="mt-1">Missing: {matchResult.missing.join(", ") || "None"}</p>
              <p className="mt-2 text-[11px] text-slate-500">{matchResult.honestyNotice}</p>
            </div>
          )}
        </section>
      </main>
    </ProtectedRoute>
  );
}

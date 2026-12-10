"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface DesignPrompt {
  id: string;
  title: string;
  difficulty: string;
  focus: string[];
}

interface DesignAttempt {
  _id: string;
  promptTitle: string;
  score: number | null;
  feedback: string;
  createdAt: string;
}

export default function SystemDesignPage() {
  const [prompts, setPrompts] = useState<DesignPrompt[]>([]);
  const [attempts, setAttempts] = useState<DesignAttempt[]>([]);
  const [promptId, setPromptId] = useState("url-shortener");
  const [requirements, setRequirements] = useState("");
  const [architecture, setArchitecture] = useState("");
  const [dataModelAndApi, setDataModelAndApi] = useState("");
  const [scalingAndTradeoffs, setScalingAndTradeoffs] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ prompts: DesignPrompt[]; attempts: DesignAttempt[] }>(
        "/api/workspace/system-design"
      );
      setPrompts(res.prompts || []);
      setAttempts(res.attempts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load system design prompts.");
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadData());
    return () => window.cancelAnimationFrame(id);
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      setError("");
      await apiRequest("/api/workspace/system-design", {
        method: "POST",
        body: { promptId, requirements, architecture, dataModelAndApi, scalingAndTradeoffs },
      });
      setRequirements("");
      setArchitecture("");
      setDataModelAndApi("");
      setScalingAndTradeoffs("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit design.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          System Design Interview Practice
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Practice requirements clarification, architecture, data modeling, APIs, and scaling trade-offs with persisted rubric feedback.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <label htmlFor="sd-prompt" className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
              Select Prompt
            </label>
            <select
              id="sd-prompt"
              value={promptId}
              onChange={(e) => setPromptId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {prompts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.difficulty})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <textarea
              rows={3}
              placeholder="1. Functional & Non-Functional Requirements (QPS, latency, availability)"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <textarea
              rows={3}
              placeholder="2. High-Level Architecture (API gateway, services, caches, queues)"
              value={architecture}
              onChange={(e) => setArchitecture(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <textarea
              rows={3}
              placeholder="3. Database Schema & API Endpoints"
              value={dataModelAndApi}
              onChange={(e) => setDataModelAndApi(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <textarea
              rows={3}
              placeholder="4. Scalability, Fault Tolerance, Security & Trade-offs"
              value={scalingAndTradeoffs}
              onChange={(e) => setScalingAndTradeoffs(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">{error}</div>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? "Evaluating Design..." : "Save & Evaluate Design"}
          </button>
        </form>

        <section className="mt-6 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Saved Design Attempts ({attempts.length})
          </h2>
          {attempts.map((a) => (
            <div key={a._id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{a.promptTitle}</h3>
                {a.score !== null && (
                  <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    Score: {a.score}/100
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{a.feedback}</p>
            </div>
          ))}
        </section>
      </main>
    </ProtectedRoute>
  );
}

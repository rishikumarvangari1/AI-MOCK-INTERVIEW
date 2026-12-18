"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface MistakeItem {
  _id: string;
  topic: string;
  question: string;
  explanation?: string;
  goodDaysCount: number;
  graduated: boolean;
}

export default function MistakesPage() {
  const [items, setItems] = useState<MistakeItem[]>([]);
  const [topic, setTopic] = useState("");
  const [question, setQuestion] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(true);

  const loadMistakes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ items: MistakeItem[] }>("/api/part-e/mistakes");
      setItems(res.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadMistakes());
    return () => window.cancelAnimationFrame(id);
  }, [loadMistakes]);

  const addMistake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    await apiRequest("/api/part-e/mistakes", {
      method: "POST",
      body: { topic: topic.trim() || "General", question: question.trim(), explanation },
    });
    setTopic("");
    setQuestion("");
    setExplanation("");
    await loadMistakes();
  };

  const markGood = async (id: string) => {
    await apiRequest(`/api/part-e/mistakes/${id}/practice`, { method: "PATCH" });
    await loadMistakes();
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Mistake Notebook</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Track weak questions and graduate them after answering well on 2 different days.</p>

        <form onSubmit={(e) => void addMistake(e)} className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
          <input type="text" placeholder="Topic (e.g. SQL Joins)" value={topic} onChange={(e) => setTopic(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
          <input type="text" placeholder="Question missed" value={question} onChange={(e) => setQuestion(e.target.value)} required className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">Add to Notebook</button>
        </form>

        <div className="mt-6 space-y-3">
          {loading ? <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" /> : items.map((m) => (
            <div key={m._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">{m.topic}</span>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">{m.question}</p>
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <span>Good days: {m.goodDaysCount}/2</span>
                  {m.graduated && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                      • Graduated <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                  )}
                </p>
              </div>
              {!m.graduated && (
                <button type="button" onClick={() => void markGood(m._id)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                  Practiced Well Today
                </button>
              )}
            </div>
          ))}
        </div>
      </main>
    </ProtectedRoute>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface StarStory {
  _id: string;
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  checklist?: {
    hasSituationAndTask: boolean;
    usesFirstPerson: boolean;
    hasMeasurableResult: boolean;
    withinTwoMinutes: boolean;
    wordCount: number;
  };
}

export default function StoriesPage() {
  const [stories, setStories] = useState<StarStory[]>([]);
  const [title, setTitle] = useState("");
  const [situation, setSituation] = useState("");
  const [task, setTask] = useState("");
  const [action, setAction] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(true);

  const loadStories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ stories: StarStory[] }>("/api/part-e/stories");
      setStories(res.stories || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadStories());
    return () => window.cancelAnimationFrame(id);
  }, [loadStories]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await apiRequest("/api/part-e/stories", {
      method: "POST",
      body: { title: title.trim(), situation, task, action, result },
    });
    setTitle("");
    setSituation("");
    setTask("");
    setAction("");
    setResult("");
    await loadStories();
  };

  const handleDelete = async (id: string) => {
    await apiRequest(`/api/part-e/stories/${id}`, { method: "DELETE" });
    await loadStories();
  };

  const exportMarkdown = () => {
    const md = stories
      .map((s) => `## ${s.title}\n- **Situation:** ${s.situation}\n- **Task:** ${s.task}\n- **Action:** ${s.action}\n- **Result:** ${s.result}\n`)
      .join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "star-stories.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Behavioural STAR Story Bank</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Private library of Situation, Task, Action, and Result stories.</p>
          </div>
          {stories.length > 0 && (
            <button type="button" onClick={exportMarkdown} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700 dark:text-slate-200">
              Export Markdown
            </button>
          )}
        </div>

        <form onSubmit={(e) => void handleSave(e)} className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <input type="text" placeholder="Story title (e.g. Reduced API latency by 40%)" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
          <div className="grid gap-3 md:grid-cols-2">
            <textarea rows={2} placeholder="Situation" value={situation} onChange={(e) => setSituation(e.target.value)} className="rounded-xl border border-slate-300 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            <textarea rows={2} placeholder="Task" value={task} onChange={(e) => setTask(e.target.value)} className="rounded-xl border border-slate-300 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            <textarea rows={2} placeholder="Action (use 'I' for your contribution)" value={action} onChange={(e) => setAction(e.target.value)} className="rounded-xl border border-slate-300 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            <textarea rows={2} placeholder="Result (include measurable numbers)" value={result} onChange={(e) => setResult(e.target.value)} className="rounded-xl border border-slate-300 p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
          </div>
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">Save Story</button>
        </form>

        <div className="mt-6 space-y-3">
          {loading ? <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" /> : stories.map((s) => (
            <div key={s._id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.title}</h2>
                <button type="button" onClick={() => void handleDelete(s._id)} className="text-xs text-red-600 hover:underline dark:text-red-400">Delete</button>
              </div>
              {s.checklist && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Words: {s.checklist.wordCount} • Uses &quot;I&quot;: {s.checklist.usesFirstPerson ? "Yes" : "No"} • Measurable Result: {s.checklist.hasMeasurableResult ? "Yes" : "No"}
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </ProtectedRoute>
  );
}

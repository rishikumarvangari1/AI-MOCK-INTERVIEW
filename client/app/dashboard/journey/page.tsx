"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface TimelineEvent {
  id: string;
  type: string;
  title: string;
  detail: string;
  createdAt: string;
}

export default function LearningJourneyPage() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [prompts, setPrompts] = useState<string[]>([]);
  const [title, setTitle] = useState("Weekly Reflection");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadTimeline() {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<{ events: TimelineEvent[]; prompts: string[] }>("/api/part-f/timeline");
      setEvents(res.events || []);
      setPrompts(res.prompts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load timeline.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void loadTimeline();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  async function handleSaveJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest("/api/part-f/journal", {
        method: "POST",
        body: JSON.stringify({ title, content }),
      });
      setContent("");
      await loadTimeline();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save reflection.");
    } finally {
      setSaving(false);
    }
  }

  function exportMarkdown() {
    const md = [
      "# My Learning Journey",
      "",
      ...events.map(
        (ev) => `- **${new Date(ev.createdAt).toLocaleDateString()}** [${ev.type}] ${ev.title} — ${ev.detail}`
      ),
    ].join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "learning-journey.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Learning Journey &amp; Reflection Journal
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            A private timeline of your real recorded sessions, resumes, applications, and reflections—no peer comparison.
          </p>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          disabled={events.length === 0}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          Export Markdown
        </button>
      </div>

      <form onSubmit={handleSaveJournal} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">New Reflection Entry</h2>
        {prompts.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setTitle(p)}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              >
                {p}
              </button>
            ))}
          </div>
        )}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Reflection title"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your reflection..."
          className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={saving || !content.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Reflection"}
        </button>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">Recorded Timeline</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading your timeline...</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-500">
            No recorded events yet. Complete an interview, resume analysis, or reflection note to start your timeline.
          </p>
        ) : (
          <ul className="space-y-3">
            {events.map((ev) => (
              <li key={ev.id} className="border-l-2 border-blue-500 pl-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 uppercase dark:bg-slate-800">{ev.type}</span>
                  <span>{new Date(ev.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">{ev.title}</p>
                {ev.detail && <p className="text-xs text-slate-600 dark:text-slate-300">{ev.detail}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

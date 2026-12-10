"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface StudyTask {
  _id: string;
  title: string;
  targetRole?: string;
  scheduledDate: string;
  durationMinutes: number;
  completed: boolean;
  reminderOptIn: boolean;
}

export default function StudyPlannerPage() {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [title, setTitle] = useState("");
  const [scheduledDate, setScheduledDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [reminderOptIn, setReminderOptIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ tasks: StudyTask[] }>("/api/workspace/study-plan");
      setTasks(res.tasks || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load study planner.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadTasks());
    return () => window.cancelAnimationFrame(id);
  }, [loadTasks]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      setError("");
      await apiRequest("/api/workspace/study-plan", {
        method: "POST",
        body: { title: title.trim(), scheduledDate, durationMinutes, reminderOptIn },
      });
      setTitle("");
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create task.");
    }
  };

  const toggleTask = async (task: StudyTask) => {
    await apiRequest(`/api/workspace/study-plan/${task._id}`, {
      method: "PATCH",
      body: { completed: !task.completed },
    });
    await loadTasks();
  };

  const deleteTask = async (id: string) => {
    await apiRequest(`/api/workspace/study-plan/${id}`, { method: "DELETE" });
    await loadTasks();
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          AI Study Planner
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Schedule daily practice goals and track completion ({completedCount}/{tasks.length} completed).
        </p>

        <form onSubmit={(e) => void addTask(e)} className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <input
            type="text"
            placeholder="Study goal (e.g. Practice 5 TypeScript questions)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="date"
            aria-label="Scheduled date"
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="number"
            aria-label="Duration in minutes"
            min={10}
            max={480}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-20 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={reminderOptIn}
              onChange={(e) => setReminderOptIn(e.target.checked)}
            />
            Opt-in reminder
          </label>
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            Add Task
          </button>
        </form>

        {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}

        <div className="mt-6 space-y-2.5">
          {loading ? (
            <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ) : tasks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No study tasks scheduled yet.
            </div>
          ) : (
            tasks.map((t) => (
              <div key={t._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <label className="flex items-center gap-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                  <input type="checkbox" checked={t.completed} onChange={() => void toggleTask(t)} />
                  <span className={t.completed ? "line-through opacity-60" : ""}>{t.title}</span>
                </label>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>{t.scheduledDate} • {t.durationMinutes}m</span>
                  <button type="button" onClick={() => void deleteTask(t._id)} className="text-red-600 hover:underline dark:text-red-400">
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}

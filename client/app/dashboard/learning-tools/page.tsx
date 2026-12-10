"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface RevisionSheet {
  id: string;
  title: string;
  lastReviewed: string;
  sources: string[];
  keyPoints: string[];
  gotchas: string[];
}

export default function LearningToolsPage() {
  // F117 Teach It Back
  const [teachText, setTeachText] = useState("");
  const [teachResult, setTeachResult] = useState<{ covered: string[]; missing: string[]; coveragePct: number } | null>(null);

  // F118 Syllabus Tracker
  const [topics, setTopics] = useState<Array<{ id: string; name: string; status: "not-started" | "learning" | "confident" }>>([
    { id: "t1", name: "DBMS Normalization & ACID", status: "learning" },
    { id: "t2", name: "OS Deadlocks & Virtual Memory", status: "not-started" },
    { id: "t3", name: "HTTP, TLS & REST Status Codes", status: "confident" },
  ]);
  const [newTopic, setNewTopic] = useState("");

  // F119 CS Revision Sheets
  const [sheets, setSheets] = useState<RevisionSheet[]>([]);

  // F122 Career Path Explorer
  const [paths, setPaths] = useState<Array<{ id: string; title: string; responsibilities: string[]; coreSkills: string[]; sources: string[]; lastReviewed: string }>>([]);

  // F121 Pomodoro Focus Timer
  const [focusSec, setFocusSec] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // F123 Daily Log & Internship Report
  const [logSummary, setLogSummary] = useState("");
  const [logs, setLogs] = useState<Array<{ _id: string; title: string; body: string }>>([]);

  // F124 Learning Goal Tracker (OKR-Lite)
  const [goals, setGoals] = useState<Array<{ id: string; title: string; current: number; target: number }>>([
    { id: "g1", title: "Complete SQL & DBMS practice sessions", current: 2, target: 5 },
    { id: "g2", title: "Write daily internship/project reflections", current: 3, target: 7 },
  ]);
  const [newGoalTitle, setNewGoalTitle] = useState("");

  useEffect(() => {
    const id = window.requestAnimationFrame(async () => {
      try {
        const [sRes, lRes, pRes] = await Promise.all([
          apiRequest<{ sheets: RevisionSheet[] }>("/api/part-g/revision-sheets"),
          apiRequest<{ logs: Array<{ _id: string; title: string; body: string }> }>("/api/part-g/daily-logs"),
          apiRequest<{ paths: Array<{ id: string; title: string; responsibilities: string[]; coreSkills: string[]; sources: string[]; lastReviewed: string }> }>("/api/part-g/career-paths"),
        ]);
        setSheets(sRes.sheets || []);
        setLogs(lRes.logs || []);
        setPaths(pRes.paths || []);
      } catch {
        // ignore if unauthenticated
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!focusRunning) return;
    const t = window.setInterval(() => {
      setFocusSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [focusRunning]);

  async function checkTeachBack() {
    const res = await apiRequest<{ covered: string[]; missing: string[]; coveragePct: number }>(
      "/api/part-g/teach-back",
      {
        method: "POST",
        body: JSON.stringify({
          explanation: teachText,
          requiredConcepts: ["index", "b-tree", "read", "write", "overhead"],
        }),
      }
    );
    setTeachResult(res);
  }

  async function addDailyLog(e: React.FormEvent) {
    e.preventDefault();
    if (!logSummary.trim()) return;
    await apiRequest("/api/part-g/daily-logs", {
      method: "POST",
      body: JSON.stringify({ summary: logSummary }),
    });
    setLogSummary("");
    const lRes = await apiRequest<{ logs: Array<{ _id: string; title: string; body: string }> }>("/api/part-g/daily-logs");
    setLogs(lRes.logs || []);
  }

  function exportReportMarkdown() {
    const md = ["# Internship / Project Daily Log Report", "", ...logs.map((l) => `## ${l.title}\n${l.body}\n`)].join("\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "internship-report.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  const mins = String(Math.floor(focusSec / 60)).padStart(2, "0");
  const secs = String(focusSec % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Learning Tools, CS Revision &amp; Internship Log (Part G)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Teach It Back (F117), Core CS Revision Sheets (F119), Pomodoro Focus Timer (F121), and Daily Internship Report Builder (F123).
        </p>
      </div>

      {/* F121 Pomodoro */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-semibold">F121: Pomodoro Focus Mode</h2>
          <p className="text-xs text-slate-500">Calm 25-minute focus timer — works offline with zero guilt messaging.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-bold text-blue-600">{mins}:{secs}</span>
          <button type="button" onClick={() => setFocusRunning((r) => !r)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
            {focusRunning ? "Pause" : "Start Focus"}
          </button>
          <button type="button" onClick={() => { setFocusRunning(false); setFocusSec(25 * 60); }} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">
            Reset
          </button>
        </div>
      </section>

      {/* F117 Teach It Back */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F117: &ldquo;Teach It Back&rdquo; (Feynman Method) — SQL Indexes</h2>
        <textarea rows={3} value={teachText} onChange={(e) => setTeachText(e.target.value)} placeholder="Explain in your own words how database indexes work and their trade-offs..." className="w-full rounded-lg border p-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
        <button type="button" onClick={checkTeachBack} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Check Key Concepts</button>
        {teachResult && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
            <p className="font-semibold">Coverage: {teachResult.coveragePct}%</p>
            <p className="text-emerald-600">Covered: {teachResult.covered.join(", ") || "None"}</p>
            <p className="text-amber-600">Missing: {teachResult.missing.join(", ") || "None"}</p>
          </div>
        )}
      </section>

      {/* F119 Core CS Revision Sheets */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">F119: Core CS Revision Sheets (Sourced &amp; Dated)</h2>
          <button type="button" onClick={() => window.print()} className="no-print rounded-lg border px-3 py-1 text-xs font-semibold">Print Sheets</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {sheets.map((s) => (
            <article key={s.id} className="rounded-lg border p-3 text-xs dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white">{s.title}</h3>
              <p className="text-[11px] text-slate-500">Reviewed: {s.lastReviewed} • Sources: {s.sources.join(", ")}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {s.keyPoints.map((kp) => <li key={kp}>{kp}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* F118 Syllabus Tracker */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">F118: Syllabus &amp; Exam-Prep Tracker</h2>
          <span className="text-xs font-semibold text-blue-600">
            {Math.round((topics.filter((t) => t.status === "confident").length / Math.max(1, topics.length)) * 100)}% confident
          </span>
        </div>
        <div className="flex gap-2">
          <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Add syllabus topic..." className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button
            type="button"
            onClick={() => {
              if (!newTopic.trim()) return;
              setTopics((prev) => [...prev, { id: `t-${Date.now()}`, name: newTopic.trim(), status: "not-started" }]);
              setNewTopic("");
            }}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Add Topic
          </button>
        </div>
        <ul className="space-y-2 text-xs">
          {topics.map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-2 dark:bg-slate-950">
              <span>{t.name}</span>
              <select
                value={t.status}
                onChange={(e) =>
                  setTopics((prev) =>
                    prev.map((item) =>
                      item.id === t.id ? { ...item, status: e.target.value as "not-started" | "learning" | "confident" } : item
                    )
                  )
                }
                className="rounded border px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="not-started">Not Started</option>
                <option value="learning">Learning</option>
                <option value="confident">Confident</option>
              </select>
            </li>
          ))}
        </ul>
      </section>

      {/* F122 Career Path Explorer */}
      {paths.length > 0 && (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold">F122: Career Path Explorer (Sourced, No Unsourced Salary Claims)</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {paths.map((p) => (
              <div key={p.id} className="rounded-lg border p-3 text-xs dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white">{p.title}</h3>
                <p className="mt-1 text-[11px] text-slate-500">Sources: {p.sources.join(", ")} ({p.lastReviewed})</p>
                <p className="mt-2 font-semibold">Core Skills:</p>
                <p className="text-slate-600 dark:text-slate-300">{p.coreSkills.join(", ")}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* F124 Learning Goal Tracker (OKR-Lite) */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F124: Personal Learning Goal Tracker (OKR-Lite)</h2>
        <div className="flex gap-2">
          <input value={newGoalTitle} onChange={(e) => setNewGoalTitle(e.target.value)} placeholder="New personal goal (e.g. Finish 5 DSA problems)..." className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button
            type="button"
            onClick={() => {
              if (!newGoalTitle.trim()) return;
              setGoals((prev) => [...prev, { id: `g-${Date.now()}`, title: newGoalTitle.trim(), current: 0, target: 5 }]);
              setNewGoalTitle("");
            }}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Add Goal
          </button>
        </div>
        <div className="space-y-2">
          {goals.map((g) => (
            <div key={g.id} className="flex items-center justify-between gap-3 rounded bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950">
              <span>{g.title}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold">{g.current}/{g.target}</span>
                <button
                  type="button"
                  onClick={() =>
                    setGoals((prev) =>
                      prev.map((item) => (item.id === g.id ? { ...item, current: Math.min(item.target, item.current + 1) } : item))
                    )
                  }
                  className="rounded border px-2 py-0.5 text-xs font-semibold"
                >
                  +1
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F123 Daily Log & Report Builder */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">F123: Internship &amp; Project Daily Log</h2>
          <button type="button" onClick={exportReportMarkdown} disabled={logs.length === 0} className="rounded-lg border px-3 py-1 text-xs font-semibold disabled:opacity-40">
            Export Report (.md)
          </button>
        </div>
        <form onSubmit={addDailyLog} className="flex gap-2">
          <input value={logSummary} onChange={(e) => setLogSummary(e.target.value)} placeholder="What I worked on and learned today..." className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">Add Log</button>
        </form>
        <ul className="space-y-2 text-xs">
          {logs.map((l) => (
            <li key={l._id} className="rounded bg-slate-50 p-2.5 dark:bg-slate-950">
              <span className="font-semibold">{l.title}:</span> {l.body}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

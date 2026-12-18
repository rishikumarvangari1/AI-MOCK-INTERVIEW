"use client";

import { useEffect, useState } from "react";
import { Check, Volume2 } from "lucide-react";

interface DrillQuestion {
  id: string;
  topic: string;
  question: string;
  keyPoints: string[];
}

const DRILL_SET: DrillQuestion[] = [
  {
    id: "d1",
    topic: "JavaScript / Web",
    question: "Explain the difference between event bubbling and event delegation.",
    keyPoints: ["Bubbling propagates up the DOM", "Delegation attaches one listener on a parent", "Uses event.target to identify child"],
  },
  {
    id: "d2",
    topic: "SQL / Databases",
    question: "When does an index speed up a query, and when can it hurt write performance?",
    keyPoints: ["Speeds up WHERE/JOIN/ORDER BY lookups", "Adds overhead on INSERT/UPDATE/DELETE", "B-tree traversal vs full table scan"],
  },
  {
    id: "d3",
    topic: "System Design",
    question: "Why would you place a cache (like Redis) in front of a relational database?",
    keyPoints: ["Lower read latency", "Reduce DB load for hot keys", "Needs cache invalidation/TTL strategy"],
  },
  {
    id: "d4",
    topic: "Behavioural (STAR)",
    question: "Tell me about a time you caught a bug before release. How did you handle it?",
    keyPoints: ["Situation & impact", "Action taken to isolate and fix", "Measurable result or prevention step"],
  },
  {
    id: "d5",
    topic: "Security",
    question: "Why should JWTs be stored in HttpOnly cookies instead of localStorage?",
    keyPoints: ["localStorage is readable by XSS scripts", "HttpOnly cookies are inaccessible to JS", "Pair with SameSite/CSRF protections"],
  },
];

export default function QuickDrillPage() {
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState("");
  const [showKeyPoints, setShowKeyPoints] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const current = DRILL_SET[index];
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  function speakQuestion() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(current.question);
    utter.rate = 1;
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Quick 5-Minute Drill
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Mobile-friendly 5-question sprint with optional Read-Aloud accessibility.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900">
          <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400">
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            {running ? "Pause" : "Start"}
          </button>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            {current.topic} • Question {index + 1} / {DRILL_SET.length}
          </span>
          <button
            type="button"
            onClick={speakQuestion}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <Volume2 size={13} strokeWidth={2} aria-hidden="true" />
            Read Aloud
          </button>
        </div>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {current.question}
        </h2>

        <textarea
          rows={5}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Draft a concise 60-second answer..."
          className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowKeyPoints((s) => !s)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            {showKeyPoints ? "Hide Key Points" : "Reveal Key Points"}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => {
                setIndex((i) => Math.max(0, i - 1));
                setShowKeyPoints(false);
                setAnswer("");
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={index === DRILL_SET.length - 1}
              onClick={() => {
                setIndex((i) => Math.min(DRILL_SET.length - 1, i + 1));
                setShowKeyPoints(false);
                setAnswer("");
              }}
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Next Question
            </button>
          </div>
        </div>

        {showKeyPoints && (
          <ul className="space-y-1 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            {current.keyPoints.map((kp) => (
              <li key={kp} className="flex items-center gap-1.5">
                <Check size={12} strokeWidth={2.5} aria-hidden="true" className="shrink-0" />
                <span>{kp}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

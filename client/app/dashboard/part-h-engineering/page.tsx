"use client";

import { useRef, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function PartHEngineeringPage() {
  // F136 Streaming SSE with Cancel
  const [streamText, setStreamText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // F138 Model Routing
  const [task, setTask] = useState("judging");
  const [budget, setBudget] = useState(100);
  const [routeOut, setRouteOut] = useState<Record<string, unknown> | null>(null);

  // F175 Confidence Calibration
  const [attempts, setAttempts] = useState<Array<{ confidence: "low" | "medium" | "high"; correct: boolean }>>([
    { confidence: "high", correct: true },
    { confidence: "high", correct: false },
    { confidence: "medium", correct: true },
    { confidence: "low", correct: false },
    { confidence: "high", correct: true },
  ]);
  const [calResult, setCalResult] = useState<{ verdict: string; message?: string; sampleSize: number } | null>(null);

  // F174 FSRS Scheduler
  const [fsrsOut, setFsrsOut] = useState<{ intervalDays: number; stabilityDays: number; sources: string[] } | null>(null);

  // F149 Skill Graph & F151 Content Recommendations & F163 Web Vitals
  const [startSkill, setStartSkill] = useState("html");
  const [targetSkill, setTargetSkill] = useState("react");
  const [skillPathOut, setSkillPathOut] = useState<string[] | null>(null);
  const [recsOut, setRecsOut] = useState<Array<{ skill: string; reason: string; nextTopics: string[] }>>([]);
  const [vitalsOut, setVitalsOut] = useState<Record<string, { count: number; p75: number }> | null>(null);

  async function startStream() {
    setStreamText("");
    setStreaming(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const resp = await fetch("/api/part-h/stream-tutor", {
        credentials: "include",
        signal: ctrl.signal,
      });
      if (!resp.ok) {
        const data = (await resp.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message || `Tutor stream failed (${resp.status}).`);
      }

      const reader = resp.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("The streaming response body is unavailable.");
      let pending = "";

      const processLine = (line: string) => {
        if (!line.startsWith("data: ")) return;
        const payload = JSON.parse(line.slice(6)) as {
          token?: string;
          complete?: boolean;
        };
        if (payload.token) {
          setStreamText((prev) =>
            prev ? `${prev} ${payload.token}` : payload.token || ""
          );
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        pending += decoder.decode(value, { stream: !done });
        const lines = pending.split(/\r?\n/);
        pending = lines.pop() || "";
        for (const line of lines) processLine(line);
        if (done) {
          if (pending) processLine(pending);
          break;
        }
      }
    } catch (error) {
      const stopped =
        error instanceof DOMException && error.name === "AbortError";
      const message = stopped
        ? "[Stopped]"
        : `[Error: ${
            error instanceof Error ? error.message : "Tutor stream failed."
          }]`;
      setStreamText((prev) => (prev ? `${prev}\n${message}` : message));
    } finally {
      setStreaming(false);
    }
  }

  function stopStream() {
    abortRef.current?.abort();
    setStreaming(false);
  }

  async function checkRouting() {
    const res = await apiRequest<{ route: Record<string, unknown> }>(
      `/api/part-h/routing?task=${encodeURIComponent(task)}&budget=${budget}`
    );
    setRouteOut(res.route);
  }

  async function runCalibration() {
    const res = await apiRequest<{ verdict: string; message?: string; sampleSize: number }>(
      "/api/part-h/calibration",
      { method: "POST", body: JSON.stringify({ attempts }) }
    );
    setCalResult(res);
  }

  async function testFsrs(rating: "again" | "hard" | "good" | "easy") {
    const res = await apiRequest<{ intervalDays: number; stabilityDays: number; sources: string[] }>(
      "/api/part-h/fsrs-schedule",
      { method: "POST", body: JSON.stringify({ cardState: { stabilityDays: 2, difficulty: 5 }, rating }) }
    );
    setFsrsOut(res);
  }

  async function findPath() {
    const res = await apiRequest<{ path: string[] | null }>("/api/part-h/skill-path", {
      method: "POST",
      body: JSON.stringify({ start: startSkill, target: targetSkill }),
    });
    setSkillPathOut(res.path);
  }

  async function loadRecs() {
    const res = await apiRequest<{ recommendations: typeof recsOut }>("/api/part-h/recommendations", {
      method: "POST",
      body: JSON.stringify({ weakSkills: ["sql", "javascript"] }),
    });
    setRecsOut(res.recommendations || []);
  }

  async function loadVitals() {
    const res = await apiRequest<{ summary: NonNullable<typeof vitalsOut> }>("/api/part-h/web-vitals/summary");
    setVitalsOut(res.summary);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          AI Engineering &amp; Learning Science (Part H)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          SSE Streaming with Cancel (F136), Cost-Aware Model Routing (F138), FSRS Scheduler (F174), and Confidence Calibration (F175).
        </p>
      </div>

      {/* F136 Streaming SSE */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F136: Streaming AI Response (SSE) with Cancel</h2>
        <div className="flex gap-2">
          <button type="button" onClick={startStream} disabled={streaming} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
            Start Stream
          </button>
          <button type="button" onClick={stopStream} disabled={!streaming} className="rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40">
            Stop Stream
          </button>
        </div>
        <p className="min-h-[42px] rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
          {streamText || "Click Start Stream to test cancellable SSE tokens..."}
        </p>
      </section>

      {/* F138 Model Routing */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F138: Model Routing by Task &amp; Budget</h2>
        <div className="flex flex-wrap gap-2">
          <select value={task} onChange={(e) => setTask(e.target.value)} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950">
            <option value="summarising">summarising (low-cost)</option>
            <option value="tutoring">tutoring (balanced)</option>
            <option value="question_generation">question_generation</option>
            <option value="judging">judging (high-accuracy)</option>
          </select>
          <input type="number" min={0} max={100} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-24 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={checkRouting} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Inspect Route</button>
        </div>
        {routeOut && (
          <pre className="rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">{JSON.stringify(routeOut, null, 2)}</pre>
        )}
      </section>

      {/* F175 Confidence Calibration */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F175: Confidence Calibration Training</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAttempts((a) => [...a, { confidence: "high", correct: true }])} className="rounded border px-2.5 py-1 text-xs">+ High / Correct</button>
          <button type="button" onClick={() => setAttempts((a) => [...a, { confidence: "high", correct: false }])} className="rounded border px-2.5 py-1 text-xs">+ High / Wrong</button>
          <button type="button" onClick={runCalibration} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Evaluate ({attempts.length} samples)</button>
        </div>
        {calResult && (
          <p className="rounded bg-slate-50 p-3 text-xs font-semibold dark:bg-slate-950">
            Verdict: {calResult.verdict} ({calResult.sampleSize} samples) {calResult.message || ""}
          </p>
        )}
      </section>

      {/* F174 FSRS Scheduler */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F174: FSRS-Style Spaced Scheduler</h2>
        <div className="flex flex-wrap gap-2">
          {(["again", "hard", "good", "easy"] as const).map((r) => (
            <button key={r} type="button" onClick={() => testFsrs(r)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold uppercase">
              {r}
            </button>
          ))}
        </div>
        {fsrsOut && (
          <div className="rounded bg-slate-50 p-3 text-xs dark:bg-slate-950">
            <p className="font-semibold">Next interval: {fsrsOut.intervalDays} day(s) • Stability: {fsrsOut.stabilityDays}d</p>
            <p className="mt-1 text-[11px] text-slate-500">Evidence sources: {fsrsOut.sources.join(" | ")}</p>
          </div>
        )}
      </section>

      {/* F149 Skill Knowledge Graph & F151 Content Recommendations */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F149 &amp; F151: Skill Knowledge Graph &amp; Content Recommendations</h2>
        <div className="flex flex-wrap gap-2">
          <input value={startSkill} onChange={(e) => setStartSkill(e.target.value)} placeholder="Start skill (html)" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <input value={targetSkill} onChange={(e) => setTargetSkill(e.target.value)} placeholder="Target skill (react)" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={findPath} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Find Shortest Path</button>
          <button type="button" onClick={loadRecs} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">My Recommendations</button>
        </div>
        {skillPathOut && (
          <p className="rounded bg-slate-50 p-2.5 font-mono text-xs dark:bg-slate-950">
            Path: {skillPathOut.join(" → ")}
          </p>
        )}
        {recsOut.length > 0 && (
          <ul className="space-y-1.5 text-xs">
            {recsOut.map((r) => (
              <li key={r.skill} className="rounded bg-slate-50 p-2.5 dark:bg-slate-950">
                <strong>{r.skill}:</strong> {r.reason} (Next: {r.nextTopics.join(", ")})
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* F163 Core Web Vitals RUM */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F163: Privacy-Friendly Core Web Vitals (Zero IP/User Storage)</h2>
        <button type="button" onClick={loadVitals} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">
          Load p75 Summary
        </button>
        {vitalsOut && (
          <pre className="rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">{JSON.stringify(vitalsOut, null, 2)}</pre>
        )}
      </section>
    </div>
  );
}

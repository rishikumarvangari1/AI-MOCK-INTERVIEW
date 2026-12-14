"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

interface AtsFinding {
  id: string;
  severity: "high" | "medium" | "low";
  message: string;
}

interface AtsResult {
  honestyNotice: string;
  plainTextView: string;
  detected: {
    email: string | null;
    phone: string | null;
    links: string[];
    sections: string[];
    datesCount: number;
    skills: string[];
  };
  findings: AtsFinding[];
}

export default function AtsSimulatorPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AtsResult | null>(null);

  async function handleSimulate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<AtsResult & { success: boolean }>("/api/part-f/ats-simulate", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run ATS parser simulation.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          ATS Resume Simulator (Honest Parser View)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          See the plain text and structural risks a typical applicant-tracking parser sees—without fake percentage scores.
        </p>
      </div>

      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
        <strong>Honesty Notice:</strong> Real ATS products differ. No check here predicts any company&apos;s system. Use this to spot layout risks like multi-column text or missing dates.
      </div>

      <form onSubmit={handleSimulate} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Paste your resume text (up to 30,000 characters)
        </label>
        <textarea
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your resume plain text here..."
          className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Simulating..." : "Simulate ATS Parse"}
          </button>
          {error && <span className="text-sm text-red-600 dark:text-red-400">{error}</span>}
        </div>
      </form>

      {result && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Parser Findings ({result.findings.length})
            </h2>
            {result.findings.length === 0 ? (
              <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                No structural parsing risks detected in this plain-text sample.
              </p>
            ) : (
              <ul className="space-y-2">
                {result.findings.map((f) => (
                  <li
                    key={f.id}
                    className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-800"
                  >
                    <span
                      className={`mr-2 inline-block rounded px-2 py-0.5 text-xs font-semibold uppercase ${
                        f.severity === "high"
                          ? "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200"
                          : f.severity === "medium"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200"
                          : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {f.severity}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200">{f.message}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-slate-200 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <p><strong>Email:</strong> {result.detected.email || "Not detected"}</p>
              <p><strong>Phone:</strong> {result.detected.phone || "Not detected"}</p>
              <p><strong>Sections:</strong> {result.detected.sections.join(", ") || "None"}</p>
              <p><strong>Date mentions:</strong> {result.detected.datesCount}</p>
              <p><strong>Detected skills:</strong> {result.detected.skills.join(", ") || "None"}</p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Plain-Text Parser View
            </h2>
            <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs text-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {result.plainTextView}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

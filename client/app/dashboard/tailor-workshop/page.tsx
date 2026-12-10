"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

interface Suggestion {
  bulletIndex: number;
  original: string;
  proposed: string;
  matchedKeywords: string[];
  validationPassed: boolean;
  validationNote: string;
}

interface WorkshopResponse {
  honestyNotice: string;
  matchingKeywords: string[];
  missingKeywords: string[];
  cosineSimilarity: number;
  suggestions: Suggestion[];
}

export default function TailorWorkshopPage() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [confirmedInput, setConfirmedInput] = useState("");
  const [accepted, setAccepted] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<WorkshopResponse | null>(null);

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAccepted({});
    try {
      const confirmedSkills = confirmedInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await apiRequest<WorkshopResponse & { success: boolean }>("/api/part-f/tailor-workshop", {
        method: "POST",
        body: JSON.stringify({ resumeText, jdText, confirmedSkills }),
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run tailoring workshop.");
    } finally {
      setLoading(false);
    }
  }

  function exportAcceptedText() {
    if (!data) return;
    const lines = data.suggestions.map((s) =>
      accepted[s.bulletIndex] ? `- ${s.proposed}` : `- ${s.original}`
    );
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tailored-bullets.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Resume Tailoring Workshop
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Align your existing resume bullets to a Job Description side-by-side—with an anti-fabrication check that never invents numbers or employers.
        </p>
      </div>

      <form onSubmit={handleRun} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Your Resume Bullets / Text
          </label>
          <textarea
            rows={7}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="- Built REST APIs with Node.js and PostgreSQL..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Target Job Description (max 15,000 chars)
          </label>
          <textarea
            rows={7}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the job description here..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
            Optional: Skills you actually have that aren&apos;t written in the bullets yet (comma-separated)
          </label>
          <input
            type="text"
            value={confirmedInput}
            onChange={(e) => setConfirmedInput(e.target.value)}
            placeholder="e.g. TypeScript, Docker"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <div className="flex items-center gap-3 md:col-span-2">
          <button
            type="submit"
            disabled={loading || !resumeText.trim() || !jdText.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze & Suggest Rewordings"}
          </button>
          {error && <span className="text-sm text-red-600 dark:text-red-400">{error}</span>}
        </div>
      </form>

      {data && (
        <div className="space-y-4">
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-200">
            <strong>Only add what is true:</strong> {data.honestyNotice}
          </div>

          <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase text-slate-500">Matched Keywords</p>
              <p className="mt-1 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                {data.matchingKeywords.join(", ") || "None"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-500">Missing JD Keywords</p>
              <p className="mt-1 text-sm font-medium text-amber-700 dark:text-amber-300">
                {data.missingKeywords.join(", ") || "None"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-500">Text Similarity (TF-IDF)</p>
              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {Math.round((data.cosineSimilarity || 0) * 100)}%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {data.suggestions.map((s) => (
              <div
                key={s.bulletIndex}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Original</p>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{s.original}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-blue-600 dark:text-blue-400">Proposed</p>
                    <p className="mt-1 text-sm text-slate-900 dark:text-white">{s.proposed}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-xs dark:border-slate-800">
                  <span className="text-slate-500">{s.validationNote}</span>
                  <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={Boolean(accepted[s.bulletIndex])}
                      onChange={(e) =>
                        setAccepted((prev) => ({ ...prev, [s.bulletIndex]: e.target.checked }))
                      }
                    />
                    I confirm this is accurate — use proposed bullet
                  </label>
                </div>
              </div>
            ))}
          </div>

          {data.suggestions.length > 0 && (
            <button
              type="button"
              onClick={exportAcceptedText}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              Export Confirmed Bullets (.txt)
            </button>
          )}
        </div>
      )}
    </div>
  );
}

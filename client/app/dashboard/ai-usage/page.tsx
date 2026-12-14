"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface AiUsageResponse {
  todayCounts: {
    interviews: number;
    resumes: number;
    assistant: number;
    total: number;
  };
  dailyLimit: number;
  remaining: number;
  providers: Record<string, boolean>;
  privacyNote: string;
}

export default function AiUsagePage() {
  const [data, setData] = useState<AiUsageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = window.requestAnimationFrame(async () => {
      try {
        const res = await apiRequest<AiUsageResponse & { success: boolean }>("/api/part-f/ai-usage");
        setData(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load AI usage summary.");
      } finally {
        setLoading(false);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          My AI Usage Today
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Transparent daily quota and provider health status.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading usage summary...</p>
      ) : error ? (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      ) : data ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Remaining Today</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {data.remaining} / {data.dailyLimit}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Interviews</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {data.todayCounts.interviews}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Resume Checks</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {data.todayCounts.resumes}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs uppercase text-slate-500">Assistant Chats</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {data.todayCounts.assistant}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Configured AI Providers</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(data.providers || {}).map(([name, configured]) => (
                <span
                  key={name}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    configured
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {name}: {configured ? "Ready" : "Not configured"}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">{data.privacyNote}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface HealthResponse {
  success: boolean;
  message: string;
  database: string;
  aiProviders: {
    gemini: boolean;
    groq: boolean;
    openrouter: boolean;
    primary: string;
  };
  timestamp: string;
}

export default function StatusPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [error, setError] = useState("");

  const checkHealth = useCallback(async () => {
    const t0 = performance.now();
    try {
      setError("");
      const res = await apiRequest<HealthResponse>("/api/health", { skipAuth: true });
      setHealth(res);
      setLatencyMs(Math.round(performance.now() - t0));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Backend health check failed.");
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void checkHealth());
    return () => window.cancelAnimationFrame(id);
  }, [checkHealth]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Platform Health & Status
        </h1>
        <button
          type="button"
          onClick={() => void checkHealth()}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Refresh Status
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {health && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase text-slate-500">Backend API</p>
            <p className="mt-1 text-lg font-bold text-emerald-600">{health.message}</p>
            {latencyMs !== null && <p className="mt-1 text-xs text-slate-500">Response time: {latencyMs} ms</p>}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase text-slate-500">MongoDB Atlas</p>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{health.database}</p>
            <p className="mt-1 text-xs text-slate-500">Checked: {new Date(health.timestamp).toLocaleTimeString()}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:col-span-2 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase text-slate-500">AI Providers Configured</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <span>Primary: <strong>{health.aiProviders.primary}</strong></span>
              <span>Gemini: <strong>{health.aiProviders.gemini ? "Configured" : "Not set"}</strong></span>
              <span>Groq: <strong>{health.aiProviders.groq ? "Configured" : "Not set"}</strong></span>
              <span>OpenRouter: <strong>{health.aiProviders.openrouter ? "Configured" : "Not set"}</strong></span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

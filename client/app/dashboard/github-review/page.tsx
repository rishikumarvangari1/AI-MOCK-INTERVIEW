"use client";

import React, { useState } from "react";
import { GitFork, Star } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { GitHubLogo } from "@/components/BrandLogo";
import { apiRequest } from "@/lib/api";

interface GitHubReviewResult {
  repo: {
    fullName: string;
    description: string;
    language: string;
    stars: number;
    forks: number;
    url: string;
  };
  readmeScore: number;
  checks: Record<string, boolean>;
  suggestions: string[];
  resumeBullets: string[];
}

export default function GitHubReviewPage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GitHubReviewResult | null>(null);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !repoUrl.trim()) return;
    try {
      setLoading(true);
      setError("");
      const res = await apiRequest<GitHubReviewResult>("/api/workspace/github-review", {
        method: "POST",
        body: { repoUrl: repoUrl.trim() },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to review repository.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-800">
            <GitHubLogo size={20} />
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Public GitHub Project &amp; README Reviewer
          </h1>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Paste a public <code>https://github.com/owner/repo</code> URL to inspect README quality and generate resume bullet ideas. Private repositories are never accessed.
        </p>

        <form onSubmit={(e) => void handleReview(e)} className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <input
            type="url"
            placeholder="https://github.com/username/repository"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            required
            className="min-w-[260px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Inspecting..." : "Review Public Repo"}
          </button>
        </form>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {result && (
          <section className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {result.repo.fullName}
                </h2>
                <p className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>{result.repo.language}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Star size={12} className="text-amber-500" aria-hidden="true" />
                    {result.repo.stars}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork size={12} aria-hidden="true" />
                    Forks {result.repo.forks}
                  </span>
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-4 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                README Quality: {result.readmeScore}/100
              </span>
            </div>

            {result.suggestions.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500">Improvement Suggestions</h3>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                  {result.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500">Resume Bullet Drafts</h3>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                {result.resumeBullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          </section>
        )}
      </main>
    </ProtectedRoute>
  );
}

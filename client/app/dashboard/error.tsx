"use client";

import React from "react";
import Link from "next/link";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      className="mx-auto flex min-h-[55vh] max-w-lg flex-col items-center justify-center px-4 text-center"
      aria-labelledby="dashboard-error-title"
    >
      <div className="w-full rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/50 dark:bg-slate-900">
        <p className="text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-400">
          Dashboard Error
        </p>
        <h1
          id="dashboard-error-title"
          className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100"
        >
          Unable to load this section
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {error?.message || "An unexpected error occurred while rendering this view."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}

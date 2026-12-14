"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface ActivityItem {
  _id: string;
  type: string;
  title: string;
  detail?: string;
  href?: string;
  userAgent?: string;
  createdAt: string;
}

interface ActivityResponse {
  items: ActivityItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  retentionNote: string;
}

export default function MyActivityPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [retentionNote, setRetentionNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivity = useCallback(async (targetPage: number) => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest<ActivityResponse>(
        `/api/profile/activity?page=${targetPage}&limit=20`
      );
      setItems(Array.isArray(data.items) ? data.items : []);
      setPage(data.pagination?.page || targetPage);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
      setRetentionNote(data.retentionNote || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load activity history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      void loadActivity(1);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [loadActivity]);

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              My Activity & Audit Trail
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Read-only record of security and learning actions on your account ({total} total).
            </p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Back to Dashboard
          </Link>
        </div>

        {retentionNote && (
          <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-200">
            <strong>Privacy & Retention:</strong> {retentionNote}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-16 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No activity recorded yet. Sign in, analyze a resume, or start an interview to see your history here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.type.replace(/_/g, " ")}
                    </span>
                    <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h2>
                  </div>
                  {item.detail && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.detail}
                    </p>
                  )}
                </div>
                <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                  <div>{new Date(item.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => void loadActivity(page - 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Previous
            </button>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => void loadActivity(page + 1)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Next
            </button>
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}

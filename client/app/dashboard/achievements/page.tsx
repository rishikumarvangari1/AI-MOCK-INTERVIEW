"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Lock, Trophy } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface BadgeCatalogItem {
  badgeId: string;
  title: string;
  description: string;
  points: number;
  earned: boolean;
}

export default function AchievementsPage() {
  const [totalPoints, setTotalPoints] = useState(0);
  const [catalog, setCatalog] = useState<BadgeCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAchievements = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ totalPoints: number; catalog: BadgeCatalogItem[] }>(
        "/api/workspace/achievements"
      );
      setTotalPoints(res.totalPoints || 0);
      setCatalog(res.catalog || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadAchievements());
    return () => window.cancelAnimationFrame(id);
  }, [loadAchievements]);

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Achievements & Milestones
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Earn points and badges as you complete interviews, resume reviews, and lessons.
            </p>
          </div>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-center dark:border-indigo-900/50 dark:bg-indigo-950/40">
            <p className="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">Total Points</p>
            <p className="text-2xl font-extrabold text-indigo-900 dark:text-indigo-100">{totalPoints}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {loading ? (
            <div className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ) : (
            catalog.map((badge) => (
              <div
                key={badge.badgeId}
                className={`rounded-2xl border p-5 ${
                  badge.earned
                    ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30"
                    : "border-slate-200 bg-white opacity-75 dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {badge.earned ? (
                      <Trophy size={16} strokeWidth={2} className="text-amber-500" aria-hidden="true" />
                    ) : (
                      <Lock size={15} strokeWidth={2} className="text-slate-400" aria-hidden="true" />
                    )}
                    {badge.title}
                  </h2>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    +{badge.points} pts
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {badge.description}
                </p>
              </div>
            ))
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}

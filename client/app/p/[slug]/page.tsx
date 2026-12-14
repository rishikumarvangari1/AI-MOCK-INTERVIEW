"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface PublicProfileData {
  slug: string;
  displayName: string;
  headline: string;
  targetRole: string;
  skills: string[];
  completedLessons: number;
  disclaimer: string;
}

export default function PublicProfilePage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.slug) return;
    apiRequest<{ publicProfile: PublicProfileData }>(`/api/part-d/p/${params.slug}`, { skipAuth: true })
      .then((res) => setProfile(res.publicProfile))
      .catch(() => setError("This public profile is unavailable or unpublished."));
  }, [params?.slug]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      {error ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {error}
        </div>
      ) : !profile ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
      ) : (
        <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{profile.displayName}</h1>
          {profile.headline && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{profile.headline}</p>}
          {profile.targetRole && <p className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">Target Role: {profile.targetRole}</p>}
          <p className="mt-3 text-xs text-slate-500">Completed Learning Lab Lessons: {profile.completedLessons}</p>
          {profile.skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {profile.skills.map((s) => (
                <span key={s} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{s}</span>
              ))}
            </div>
          )}
          <p className="mt-6 border-t border-slate-200 pt-3 text-[11px] text-slate-400 dark:border-slate-800">{profile.disclaimer}</p>
        </article>
      )}
    </main>
  );
}

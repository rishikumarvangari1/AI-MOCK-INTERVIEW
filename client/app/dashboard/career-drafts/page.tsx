"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

export default function CareerDraftsAndCoachPage() {
  // Cover letter & LinkedIn
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [company, setCompany] = useState("");
  const [highlights, setHighlights] = useState("");
  const [drafts, setDrafts] = useState<{ coverLetterDraft: string; linkedinAboutDraft: string; connectionNote: string; note: string } | null>(null);

  // Voice metrics
  const [transcript, setTranscript] = useState("");
  const [voiceMetrics, setVoiceMetrics] = useState<{ wpm: number; totalFillers: number; clarityHint: string; privacyNotice: string } | null>(null);

  // Public profile toggle
  const [pubProfile, setPubProfile] = useState<{ slug: string; enabled: boolean; displayName: string; headline: string } | null>(null);

  const loadPublic = useCallback(async () => {
    const res = await apiRequest<{ profile: { slug: string; enabled: boolean; displayName: string; headline: string } }>("/api/part-d/public-profile");
    setPubProfile(res.profile);
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadPublic());
    return () => window.cancelAnimationFrame(id);
  }, [loadPublic]);

  const generateDrafts = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ drafts: typeof drafts }>("/api/part-d/cover-letter", {
      method: "POST",
      body: { targetRole, company, highlights },
    });
    setDrafts(res.drafts);
  };

  const analyzeVoice = async () => {
    if (!transcript.trim()) return;
    const res = await apiRequest<{ metrics: typeof voiceMetrics }>("/api/part-d/voice-analyze", {
      method: "POST",
      body: { transcript, durationSeconds: 60 },
    });
    setVoiceMetrics(res.metrics);
  };

  const togglePublic = async () => {
    if (!pubProfile) return;
    const res = await apiRequest<{ profile: typeof pubProfile }>("/api/part-d/public-profile", {
      method: "PUT",
      body: { ...pubProfile, enabled: !pubProfile.enabled },
    });
    setPubProfile(res.profile);
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Cover Letter, Voice Pace & Public Profile</h1>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Cover Letter & LinkedIn Draft Helper</h2>
          <form onSubmit={(e) => void generateDrafts(e)} className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" placeholder="Target Role" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} required className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input type="text" placeholder="Company (optional)" value={company} onChange={(e) => setCompany(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
            </div>
            <input type="text" placeholder="Your real project/skill highlights" value={highlights} onChange={(e) => setHighlights(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">Generate Drafts</button>
          </form>
          {drafts && (
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-800">
              <pre className="whitespace-pre-wrap">{drafts.coverLetterDraft}</pre>
              <p className="font-semibold">LinkedIn About: {drafts.linkedinAboutDraft}</p>
              <p className="font-semibold">Connection Note (&le;300 chars): {drafts.connectionNote}</p>
              <p className="text-[11px] text-slate-500">{drafts.note}</p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Voice Transcript Pace & Filler Analyzer</h2>
          <p className="mt-1 text-xs text-slate-500">Your voice stays in your browser. Paste a transcript to measure WPM and filler words (um, uh, like).</p>
          <textarea rows={3} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="Paste spoken answer transcript..." className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={() => void analyzeVoice()} className="mt-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">Analyze Pace</button>
          {voiceMetrics && (
            <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800">
              <p><strong>{voiceMetrics.wpm} WPM</strong> • Fillers: <strong>{voiceMetrics.totalFillers}</strong></p>
              <p>{voiceMetrics.clarityHint}</p>
              <p className="mt-1 text-[11px] text-slate-500">{voiceMetrics.privacyNotice}</p>
            </div>
          )}
        </section>

        {pubProfile && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Opt-In Public Profile</h2>
            <p className="mt-1 text-xs text-slate-500">OFF by default. Unlisted URL with noindex. Never shares email, resume text, or interview answers.</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => void togglePublic()} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">
                {pubProfile.enabled ? "Unpublish Profile" : "Publish Unlisted Profile"}
              </button>
              {pubProfile.enabled && (
                <Link href={`/p/${pubProfile.slug}`} className="text-xs font-semibold text-indigo-600 underline dark:text-indigo-400">
                  Open /p/{pubProfile.slug}
                </Link>
              )}
            </div>
          </section>
        )}
      </main>
    </ProtectedRoute>
  );
}

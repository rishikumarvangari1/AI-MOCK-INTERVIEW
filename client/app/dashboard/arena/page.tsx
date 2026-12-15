"use client";

import React, { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

type ChallengeQuestion = { id: number; text: string; topic: string };
type ChallengeParticipant = {
  userId: string;
  name: string;
  status: string;
  score: number | null;
  rank: number | null;
};
type Challenge = {
  id: string;
  title: string;
  domainId: string;
  difficulty: string;
  visibility: string;
  inviteCode: string;
  status: string;
  questions: ChallengeQuestion[];
  participants: ChallengeParticipant[];
};
type LeaderboardEntry = {
  userId: string;
  name: string;
  averageScore: number;
  challenges: number;
  wins: number;
};

function PeerArenaContent() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [active, setActive] = useState<Challenge | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [title, setTitle] = useState("Python & Backend Sprint");
  const [domainId, setDomainId] = useState("python");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadArena = async () => {
    try {
      const [cRes, lRes] = await Promise.all([
        apiRequest<{ challenges: Challenge[] }>("/api/challenges"),
        apiRequest<{ leaderboard: LeaderboardEntry[] }>("/api/challenges/leaderboard"),
      ]);
      setChallenges(cRes.challenges || []);
      setLeaderboard(lRes.leaderboard || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load arena.");
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ challenges: Challenge[] }>("/api/challenges"),
      apiRequest<{ leaderboard: LeaderboardEntry[] }>("/api/challenges/leaderboard"),
    ])
      .then(([cRes, lRes]) => {
        if (!active) return;
        setChallenges(cRes.challenges || []);
        setLeaderboard(lRes.leaderboard || []);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load arena.");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<{ challenge: Challenge }>("/api/challenges", {
        method: "POST",
        body: { title, domainId, difficulty: "intermediate", questionCount: 3 },
      });
      setActive(res.challenge);
      setAnswers(res.challenge.questions.map(() => ""));
      await loadArena();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create challenge.");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (challengeId: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<{ challenge: Challenge }>(`/api/challenges/${challengeId}/join`, {
        method: "POST",
        body: {},
      });
      setActive(res.challenge);
      setAnswers(res.challenge.questions.map(() => ""));
      await loadArena();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to join challenge.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<{ challenge: Challenge }>(`/api/challenges/${active.id}/submit`, {
        method: "POST",
        body: { answers, timeSpentSeconds: 180 },
      });
      setActive(res.challenge);
      await loadArena();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit challenge.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Peer Challenge Arena
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Create shared domain challenges, invite peers, submit answers, and compare ranked results.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Challenge title"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          required
        />
        <select
          value={domainId}
          onChange={(e) => setDomainId(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="java">Java</option>
          <option value="backend">Backend Engineering</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Create Challenge
        </button>
      </form>

      {active && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6 dark:border-indigo-900/40 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{active.title}</h2>
            <span className="text-xs font-semibold text-indigo-600">Invite Code: {active.inviteCode}</span>
          </div>
          {active.questions.map((q, idx) => (
            <div key={q.id} className="space-y-2">
              <p className="text-sm font-medium">{idx + 1}. {q.text}</p>
              <textarea
                rows={3}
                value={answers[idx] || ""}
                onChange={(e) => {
                  const next = [...answers];
                  next[idx] = e.target.value;
                  setAnswers(next);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white"
          >
            Submit Challenge Answers
          </button>

          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase text-slate-500">Participants</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {active.participants.map((p) => (
                <li key={p.userId}>
                  {p.name} — {p.status}
                  {p.score !== null ? ` • Score: ${p.score}/100 (Rank #${p.rank})` : ""}
                </li>
              ))}
            </ul>
          </div>
        </form>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">Open & Joined Challenges</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {challenges.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.domainId} • {c.status} • {c.participants.length} joined</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleJoin(c.id)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-indigo-600"
                >
                  Open / Join
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold">Arena Leaderboard</h2>
          {leaderboard.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Complete a challenge to appear on the leaderboard.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {leaderboard.map((row, idx) => (
                <li key={row.userId} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-800">
                  <span>#{idx + 1} {row.name}</span>
                  <span className="font-semibold">{row.averageScore}/100 ({row.wins} wins)</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ArenaPage() {
  return (
    <ProtectedRoute>
      <PeerArenaContent />
    </ProtectedRoute>
  );
}

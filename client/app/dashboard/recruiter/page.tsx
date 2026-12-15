"use client";

import React, { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

type RecruiterTurn = {
  stage: string;
  question: string;
  answer?: string;
  feedback?: string;
  communicationScore?: number;
  clarityScore?: number;
};

type RecruiterSummary = {
  overallScore: number;
  communicationAverage: number;
  clarityAverage: number;
  stagesCompleted: number;
  totalStages: number;
  recommendation: string;
};

type RecruiterSession = {
  _id: string;
  candidateRole: string;
  experienceTier: string;
  recruiterPersona: string;
  currentStageIndex: number;
  status: "active" | "completed";
  turns: RecruiterTurn[];
  summary?: RecruiterSummary | null;
};

function RecruiterSimulatorContent() {
  const [role, setRole] = useState("Software Developer");
  const [tier, setTier] = useState<"fresher" | "experienced">("fresher");
  const [session, setSession] = useState<RecruiterSession | null>(null);
  const [history, setHistory] = useState<RecruiterSession[]>([]);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const res = await apiRequest<{ sessions: RecruiterSession[] }>("/api/recruiter/history");
      setHistory(res.sessions || []);
    } catch {
      // ignore initial history load error
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest<{ sessions: RecruiterSession[] }>("/api/recruiter/history")
      .then((res) => {
        if (active) setHistory(res.sessions || []);
      })
      .catch(() => {
        // ignore initial history load error
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<{ session: RecruiterSession }>("/api/recruiter/start", {
        method: "POST",
        body: { candidateRole: role, experienceTier: tier },
      });
      setSession(res.session);
      setAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start recruiter session.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || loading || !answer.trim()) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<{ session: RecruiterSession }>(
        `/api/recruiter/${session._id}/answer`,
        { method: "POST", body: { answer } }
      );
      setSession(res.session);
      setAnswer("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit answer.");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!session || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest<{ session: RecruiterSession }>(
        `/api/recruiter/${session._id}/complete`,
        { method: "POST" }
      );
      setSession(res.session);
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete session.");
    } finally {
      setLoading(false);
    }
  };

  const activeTurn = session?.turns?.[session.currentStageIndex];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          AI Recruiter Simulator
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Practice structured HR screening across intro, education, experience, projects, behavioral, career goals, and compensation expectations.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {!session && (
        <form onSubmit={handleStart} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="candidateRole" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Target Role
              </label>
              <input
                id="candidateRole"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                required
              />
            </div>
            <div>
              <label htmlFor="experienceTier" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                Candidate Tier
              </label>
              <select
                id="experienceTier"
                value={tier}
                onChange={(e) => setTier(e.target.value as "fresher" | "experienced")}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="fresher">Fresher / Entry Level</option>
                <option value="experienced">Experienced Professional</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Starting Screening..." : "Start Recruiter Screening"}
          </button>
        </form>
      )}

      {session && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {session.recruiterPersona} • {session.candidateRole}
              </span>
              <p className="text-xs text-slate-500">Status: {session.status}</p>
            </div>
            {session.status === "active" && (
              <button
                type="button"
                onClick={handleComplete}
                disabled={loading}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Finish Screening
              </button>
            )}
          </div>

          <div className="space-y-3">
            {session.turns.map((turn, idx) => (
              <div key={`${turn.stage}-${idx}`} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60">
                <p className="text-xs font-bold uppercase text-slate-500">{turn.stage.replace("_", " ")}</p>
                <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">{turn.question}</p>
                {turn.answer && (
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                    <strong>Your answer:</strong> {turn.answer}
                  </p>
                )}
                {turn.feedback && (
                  <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                    Feedback ({turn.communicationScore}/100): {turn.feedback}
                  </p>
                )}
              </div>
            ))}
          </div>

          {session.status === "active" && activeTurn && !activeTurn.answer && (
            <form onSubmit={handleAnswer} className="space-y-3">
              <textarea
                rows={4}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write your response to the recruiter..."
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Evaluating..." : "Submit Response"}
              </button>
            </form>
          )}

          {session.summary && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/40">
              <h2 className="text-base font-bold text-indigo-950 dark:text-indigo-200">
                Recruiter Assessment Summary ({session.summary.overallScore}/100)
              </h2>
              <p className="mt-1 text-sm text-indigo-900 dark:text-indigo-300">
                Communication: {session.summary.communicationAverage}/100 • Clarity: {session.summary.clarityAverage}/100
              </p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{session.summary.recommendation}</p>
              <button
                type="button"
                onClick={() => setSession(null)}
                className="mt-3 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                New Screening
              </button>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Past Recruiter Screenings</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {history.map((item) => (
              <li key={item._id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-800">
                <span>{item.candidateRole} ({item.experienceTier}) — {item.status}</span>
                {item.summary && <span className="font-semibold text-indigo-600">{item.summary.overallScore}/100</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function RecruiterPage() {
  return (
    <ProtectedRoute>
      <RecruiterSimulatorContent />
    </ProtectedRoute>
  );
}

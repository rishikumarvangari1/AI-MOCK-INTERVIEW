"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface ResourceItem {
  id: string;
  title: string;
  url: string;
  skill: string;
  level: string;
}

interface TemplateItem {
  id: string;
  title: string;
  subject: string;
  body: string;
}

export default function CareerToolsPage() {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [micStatus, setMicStatus] = useState("Not tested");

  const loadAll = useCallback(async () => {
    const [r, t] = await Promise.all([
      apiRequest<{ resources: ResourceItem[] }>("/api/part-e/resources"),
      apiRequest<{ templates: TemplateItem[] }>("/api/part-e/templates"),
    ]);
    setResources(r.resources || []);
    setTemplates(t.templates || []);
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadAll());
    return () => window.cancelAnimationFrame(id);
  }, [loadAll]);

  const testMicLocal = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus("Browser does not support media check.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((tr) => tr.stop());
      setMicStatus("Microphone OK (tested locally, nothing recorded).");
    } catch {
      setMicStatus("Microphone permission denied or unavailable.");
    }
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Career & Interview Readiness Tools</h1>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Interview Day Readiness Checker</h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Status: {micStatus}</p>
          <button type="button" onClick={() => void testMicLocal()} className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            Test Microphone Locally
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Follow-Up & Thank-You Email Drafts</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {templates.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">{t.title}</h3>
                <p className="mt-1 text-[11px] text-slate-500">Subject: {t.subject}</p>
                <pre className="mt-2 whitespace-pre-wrap text-[11px] text-slate-700 dark:text-slate-300">{t.body}</pre>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Curated Official Learning Resources</h2>
          <ul className="mt-3 space-y-2 text-xs">
            {resources.map((r) => (
              <li key={r.id}>
                <a href={r.url} target="_blank" rel="noreferrer" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
                  {r.title}
                </a>{" "}
                <span className="text-slate-500">({r.skill} • {r.level})</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </ProtectedRoute>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { DomainLogo } from "@/components/DomainLogo";
import { DOMAINS } from "@/lib/domains";

const QUICK_MODULES = [
  { title: "AI Mock Interview", href: "/dashboard/interview", category: "Practice" },
  { title: "Quick 5-Min Drills", href: "/dashboard/quick-drill", category: "Practice" },
  { title: "Company-Specific Prep", href: "/dashboard/company-prep", category: "Practice" },
  { title: "System Design Practice", href: "/dashboard/system-design", category: "Practice" },
  { title: "Resume Analyzer & Charts", href: "/dashboard/resume", category: "Resume" },
  { title: "ATS Resume Builder", href: "/dashboard/resume/builder", category: "Resume" },
  { title: "ATS Simulator", href: "/dashboard/ats-simulator", category: "Resume" },
  { title: "Tailor Workshop", href: "/dashboard/tailor-workshop", category: "Resume" },
  { title: "Career Intelligence & Plan", href: "/dashboard/career", category: "Career" },
  { title: "Job Matching & Tracker", href: "/dashboard/jobs", category: "Career" },
  { title: "Skill Gap Analysis", href: "/dashboard/skills", category: "Career" },
  { title: "Offer Comparison Calculator", href: "/dashboard/offer-calculator", category: "Career" },
  { title: "Learning Roadmap", href: "/dashboard/roadmap", category: "Learning" },
  { title: "Language & Excel Lab", href: "/dashboard/learning-lab", category: "Learning" },
  { title: "Interactive Labs", href: "/dashboard/interactive-labs", category: "Learning" },
  { title: "SQL, Data & ML Labs", href: "/dashboard/data-sql-labs", category: "Learning" },
  { title: "Regex Lab", href: "/dashboard/regex-lab", category: "Learning" },
  { title: "SM-2 Flashcards", href: "/dashboard/flashcards", category: "Revision" },
  { title: "STAR Story Bank", href: "/dashboard/stories", category: "Revision" },
  { title: "Mistake Notebook", href: "/dashboard/mistakes", category: "Revision" },
  { title: "AI Study Planner", href: "/dashboard/study-planner", category: "Planning" },
  { title: "Personal Notes & Bookmarks", href: "/dashboard/notes", category: "Planning" },
  { title: "GitHub Repo Review", href: "/dashboard/github-review", category: "Portfolio" },
  { title: "Achievements & Badges", href: "/dashboard/achievements", category: "Progress" },
  { title: "Analytics & Score Trends", href: "/dashboard/analytics", category: "Progress" },
  { title: "My Activity & Audit Trail", href: "/dashboard/activity", category: "Account" },
];

export default function GlobalSearchPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const matchedModules = useMemo(
    () => QUICK_MODULES.filter((m) => !q || m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)),
    [q]
  );

  const matchedDomains = useMemo(
    () =>
      DOMAINS.filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q) ||
          d.topics.some((t) => t.toLowerCase().includes(q))
      ).slice(0, 15),
    [q]
  );

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Global Search
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Search across all {DOMAINS.length} interview domains and platform modules.
        </p>

        <input
          type="search"
          aria-label="Search domains and features"
          placeholder="Search (e.g. TypeScript, System Design, Flashcards, SQL)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-4 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />

        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Workspace Modules ({matchedModules.length})</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {matchedModules.map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className="rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-800 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              >
                {m.title} <span className="ml-1 text-slate-400">({m.category})</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">Interview Domains ({matchedDomains.length})</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {matchedDomains.map((d) => (
              <Link
                key={d.id}
                href={`/dashboard/interview?domain=${encodeURIComponent(d.id)}`}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-900"
              >
                <DomainLogo domainId={d.id} size="sm" />
                <div className="min-w-0">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {d.title}
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{d.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}

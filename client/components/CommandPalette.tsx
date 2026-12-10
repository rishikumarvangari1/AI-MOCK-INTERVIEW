"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DOMAINS } from "@/lib/domains";

const ROUTES = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "AI Mock Interview", href: "/dashboard/interview" },
  { label: "Resume Analyzer & Charts", href: "/dashboard/resume" },
  { label: "Language & Excel Learning Lab", href: "/dashboard/learning-lab" },
  { label: "STAR Story Bank", href: "/dashboard/stories" },
  { label: "Mistake Notebook", href: "/dashboard/mistakes" },
  { label: "Topic Mastery & JD Matcher", href: "/dashboard/mastery" },
  { label: "Offer Comparison Calculator", href: "/dashboard/offer-calculator" },
  { label: "Career Tools (Readiness, Drafts, Certs)", href: "/dashboard/career-tools" },
  { label: "SM-2 Flashcards", href: "/dashboard/flashcards" },
  { label: "GitHub Repo Review", href: "/dashboard/github-review" },
  { label: "Global Search", href: "/dashboard/search" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const routeMatches = ROUTES.filter((r) => !q || r.label.toLowerCase().includes(q));
    const domainMatches = DOMAINS.filter((d) => !q || d.title.toLowerCase().includes(q))
      .slice(0, 6)
      .map((d) => ({ label: `Practice: ${d.title}`, href: `/dashboard/interview?domain=${encodeURIComponent(d.id)}` }));
    return [...routeMatches, ...domainMatches].slice(0, 12);
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-24 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="search"
          autoFocus
          placeholder="Jump to page or domain (Esc to close)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
          {items.map((item) => (
            <li key={item.href}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  router.push(item.href);
                }}
                className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

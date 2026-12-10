"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface BookmarkItem {
  _id: string;
  kind: "question" | "lesson";
  refId: string;
  title: string;
  domainOrLanguage?: string;
  notes?: string;
  createdAt: string;
}

export default function BookmarksPage() {
  const [items, setItems] = useState<BookmarkItem[]>([]);
  const [kind, setKind] = useState<"question" | "lesson">("question");
  const [title, setTitle] = useState("");
  const [domainOrLanguage, setDomainOrLanguage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ items: BookmarkItem[] }>("/api/workspace/bookmarks");
      setItems(res.items || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadBookmarks());
    return () => window.cancelAnimationFrame(id);
  }, [loadBookmarks]);

  const addBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await apiRequest("/api/workspace/bookmarks", {
      method: "POST",
      body: {
        kind,
        refId: `${kind}-${Date.now()}`,
        title: title.trim(),
        domainOrLanguage: domainOrLanguage.trim(),
      },
    });
    setTitle("");
    setDomainOrLanguage("");
    await loadBookmarks();
  };

  const remove = async (id: string) => {
    await apiRequest(`/api/workspace/bookmarks/${id}`, { method: "DELETE" });
    await loadBookmarks();
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Saved Bookmarks & Revision Queue
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Bookmark difficult interview questions and programming lessons to revise later.
        </p>

        <form onSubmit={(e) => void addBookmark(e)} className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <select
            aria-label="Bookmark type"
            value={kind}
            onChange={(e) => setKind(e.target.value as "question" | "lesson")}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="question">Question</option>
            <option value="lesson">Lesson</option>
          </select>
          <input
            type="text"
            placeholder="Question or lesson title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="text"
            placeholder="Domain / Language"
            value={domainOrLanguage}
            onChange={(e) => setDomainOrLanguage(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            Save Bookmark
          </button>
        </form>

        <div className="mt-6 space-y-2.5">
          {loading ? (
            <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No bookmarks saved yet.
            </div>
          ) : (
            items.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <span className="mr-2 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {item.kind}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.title}</span>
                  {item.domainOrLanguage && (
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">({item.domainOrLanguage})</span>
                  )}
                </div>
                <button type="button" onClick={() => void remove(item._id)} className="text-xs text-red-600 hover:underline dark:text-red-400">
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}

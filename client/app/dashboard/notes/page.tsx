"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pin } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface NoteItem {
  _id: string;
  title: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ notes: NoteItem[] }>("/api/part-d/notes");
      setNotes(res.notes || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadNotes());
    return () => window.cancelAnimationFrame(id);
  }, [loadNotes]);

  const createNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await apiRequest("/api/part-d/notes", { method: "POST", body: { title: title.trim(), body } });
    setTitle("");
    setBody("");
    await loadNotes();
  };

  const togglePin = async (note: NoteItem) => {
    await apiRequest(`/api/part-d/notes/${note._id}`, { method: "PATCH", body: { pinned: !note.pinned } });
    await loadNotes();
  };

  const deleteNote = async (id: string) => {
    await apiRequest(`/api/part-d/notes/${id}`, { method: "DELETE" });
    await loadNotes();
  };

  const exportMd = () => {
    const md = notes.map((n) => `# ${n.title}\n\n${n.body}\n`).join("\n---\n\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-notes.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Personal Notes</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Private study notes (sanitized, up to 20,000 chars each).</p>
          </div>
          {notes.length > 0 && (
            <button type="button" onClick={exportMd} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700 dark:text-slate-200">
              Export Markdown
            </button>
          )}
        </div>

        <form onSubmit={(e) => void createNote(e)} className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <input type="text" placeholder="Note title" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <textarea rows={4} placeholder="Write Markdown notes..." value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">Save Note</button>
        </form>

        <div className="mt-6 space-y-3">
          {loading ? <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" /> : notes.map((n) => (
            <div key={n._id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                  {n.pinned && <Pin size={14} strokeWidth={2} className="text-indigo-500" aria-hidden="true" />}
                  {n.title}
                </h2>
                <div className="flex gap-3 text-xs">
                  <button type="button" onClick={() => void togglePin(n)} className="text-indigo-600 hover:underline dark:text-indigo-400">{n.pinned ? "Unpin" : "Pin"}</button>
                  <button type="button" onClick={() => void deleteNote(n._id)} className="text-red-600 hover:underline dark:text-red-400">Delete</button>
                </div>
              </div>
              <pre className="mt-2 whitespace-pre-wrap text-xs text-slate-700 dark:text-slate-300">{n.body}</pre>
            </div>
          ))}
        </div>
      </main>
    </ProtectedRoute>
  );
}

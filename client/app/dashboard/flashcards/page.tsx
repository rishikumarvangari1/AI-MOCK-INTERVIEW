"use client";

import React, { useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface FlashcardItem {
  _id: string;
  deck: string;
  front: string;
  back: string;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
}

export default function FlashcardsPage() {
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [deck, setDeck] = useState("General");
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const loadCards = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiRequest<{ cards: FlashcardItem[] }>("/api/workspace/flashcards");
      setCards(res.cards || []);
      setNowMs(Date.now());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => void loadCards());
    return () => window.cancelAnimationFrame(id);
  }, [loadCards]);

  const createCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    await apiRequest("/api/workspace/flashcards", {
      method: "POST",
      body: { deck: deck.trim() || "General", front: front.trim(), back: back.trim() },
    });
    setFront("");
    setBack("");
    await loadCards();
  };

  const reviewCard = async (id: string, rating: "again" | "hard" | "good" | "easy") => {
    await apiRequest(`/api/workspace/flashcards/${id}/review`, {
      method: "POST",
      body: { rating },
    });
    setFlippedId(null);
    await loadCards();
  };

  const deleteCard = async (id: string) => {
    await apiRequest(`/api/workspace/flashcards/${id}`, { method: "DELETE" });
    await loadCards();
  };

  const exportCsv = () => {
    const rows = ["Deck,Front,Back,IntervalDays", ...cards.map((c) => `"${c.deck.replace(/"/g, '""')}","${c.front.replace(/"/g, '""')}","${c.back.replace(/"/g, '""')}",${c.intervalDays}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flashcards-deck.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const dueCount = cards.filter((c) => nowMs > 0 && new Date(c.nextReviewAt).getTime() <= nowMs).length;

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              SM-2 Spaced Repetition Flashcards
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {cards.length} total cards • {dueCount} due for review now
            </p>
          </div>
          {cards.length > 0 && (
            <button
              type="button"
              onClick={exportCsv}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Export Deck (.csv)
            </button>
          )}
        </div>

        <form onSubmit={(e) => void createCard(e)} className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900">
          <input
            type="text"
            placeholder="Deck (e.g. React)"
            value={deck}
            onChange={(e) => setDeck(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="text"
            placeholder="Front (Question / Concept)"
            value={front}
            onChange={(e) => setFront(e.target.value)}
            required
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="text"
            placeholder="Back (Answer / Explanation)"
            value={back}
            onChange={(e) => setBack(e.target.value)}
            required
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            Add Card
          </button>
        </form>

        <div className="mt-6 space-y-3">
          {loading ? (
            <div className="h-28 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ) : cards.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No flashcards yet. Add your first concept card above!
            </div>
          ) : (
            cards.map((card) => {
              const flipped = flippedId === card._id;
              return (
                <div key={card._id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-bold uppercase">{card.deck} • Interval: {card.intervalDays}d</span>
                    <button type="button" onClick={() => void deleteCard(card._id)} className="text-red-600 hover:underline dark:text-red-400">
                      Delete
                    </button>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100">{card.front}</p>
                  {flipped ? (
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <p>{card.back}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(["again", "hard", "good", "easy"] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => void reviewCard(card._id, r)}
                            className="rounded-lg border border-indigo-300 px-3 py-1 text-xs font-semibold capitalize text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:text-indigo-300"
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setFlippedId(card._id)}
                      className="mt-3 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Show Answer
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}

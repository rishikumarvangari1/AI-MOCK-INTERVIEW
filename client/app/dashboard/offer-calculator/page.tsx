"use client";

import React, { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";

interface OfferRow {
  company: string;
  role: string;
  fixedPay: number;
  variablePay: number;
  joiningBonus: number;
  benefitsRating: number;
  growthRating: number;
}

interface OfferResult {
  company: string;
  role: string;
  totalComp: number;
  weightedScore: number;
}

export default function OfferCalculatorPage() {
  const [offers, setOffers] = useState<OfferRow[]>([
    { company: "Offer A", role: "Software Engineer", fixedPay: 100000, variablePay: 10000, joiningBonus: 5000, benefitsRating: 8, growthRating: 8 },
    { company: "Offer B", role: "Software Engineer", fixedPay: 115000, variablePay: 5000, joiningBonus: 0, benefitsRating: 6, growthRating: 7 },
  ]);
  const [results, setResults] = useState<OfferResult[]>([]);
  const [disclaimer, setDisclaimer] = useState("");

  const compare = async () => {
    const res = await apiRequest<{ results: OfferResult[]; disclaimer: string }>("/api/part-e/offer-compare", {
      method: "POST",
      body: { offers },
    });
    setResults(res.results || []);
    setDisclaimer(res.disclaimer || "");
  };

  return (
    <ProtectedRoute>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Offer & Salary Comparison Calculator</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Compare offers using only your own entered numbers (not tax, legal, or financial advice).</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {offers.map((offer, idx) => (
            <div key={idx} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <input type="text" value={offer.company} onChange={(e) => setOffers((prev) => prev.map((o, i) => (i === idx ? { ...o, company: e.target.value } : o)))} className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              <label className="block text-[11px] text-slate-500">Fixed Pay
                <input type="number" value={offer.fixedPay} onChange={(e) => setOffers((prev) => prev.map((o, i) => (i === idx ? { ...o, fixedPay: Number(e.target.value) } : o)))} className="mt-0.5 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              </label>
              <label className="block text-[11px] text-slate-500">Variable + Joining Bonus
                <input type="number" value={offer.variablePay} onChange={(e) => setOffers((prev) => prev.map((o, i) => (i === idx ? { ...o, variablePay: Number(e.target.value) } : o)))} className="mt-0.5 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              </label>
              <label className="block text-[11px] text-slate-500">Growth Rating (1–10)
                <input type="number" min={0} max={10} value={offer.growthRating} onChange={(e) => setOffers((prev) => prev.map((o, i) => (i === idx ? { ...o, growthRating: Number(e.target.value) } : o)))} className="mt-0.5 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
              </label>
            </div>
          ))}
        </div>

        <button type="button" onClick={() => void compare()} className="mt-4 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
          Compare Offers
        </button>

        {results.length > 0 && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid gap-4 sm:grid-cols-2">
              {results.map((r, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{r.company}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">Total Entered Comp: {r.totalComp.toLocaleString()}</p>
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Weighted Score: {r.weightedScore}/100</p>
                </div>
              ))}
            </div>
            {disclaimer && <p className="mt-3 text-[11px] text-slate-500">{disclaimer}</p>}
          </div>
        )}
      </main>
    </ProtectedRoute>
  );
}

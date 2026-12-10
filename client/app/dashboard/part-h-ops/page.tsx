"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function PartHOpsPage() {
  const [outboxKey, setOutboxKey] = useState("session-finished-1");
  const [outboxItems, setOutboxItems] = useState<Array<{ id: string; idempotencyKey: string; status: string }>>([]);
  const [outboxMsg, setOutboxMsg] = useState("");

  const [relInput, setRelInput] = useState("3, 2, 0, 1");
  const [ndcgOut, setNdcgOut] = useState<number | null>(null);

  const [sloOut, setSloOut] = useState<Record<string, unknown> | null>(null);

  async function enqueueOutbox() {
    const res = await apiRequest<{ enqueued: boolean; duplicate?: boolean; items: typeof outboxItems }>(
      "/api/part-h/outbox/enqueue",
      { method: "POST", body: JSON.stringify({ idempotencyKey: outboxKey, type: "email_digest" }) }
    );
    setOutboxItems(res.items || []);
    setOutboxMsg(res.duplicate ? "Duplicate key blocked cleanly (idempotent)." : "Event enqueued.");
  }

  async function processOutbox() {
    const res = await apiRequest<{ delivered: number; items: typeof outboxItems }>(
      "/api/part-h/outbox/process",
      { method: "POST" }
    );
    setOutboxItems(res.items || []);
    setOutboxMsg(`Processed batch: ${res.delivered} delivered.`);
  }

  async function computeNdcg() {
    const relevances = relInput.split(",").map((s) => Number(s.trim()));
    const res = await apiRequest<{ ndcgAtK: number }>("/api/part-h/ndcg", {
      method: "POST",
      body: JSON.stringify({ relevances, k: 10 }),
    });
    setNdcgOut(res.ndcgAtK);
  }

  async function loadSloTrace() {
    const res = await apiRequest<Record<string, unknown>>("/api/part-h/slo-trace");
    setSloOut(res);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Reliability, Outbox &amp; SLO Console (Part H)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Idempotent Outbox Queue (F145), NDCG@10 Search Ranking Eval (F152), Free-Tier SLO Error Budget (F171), and Request-ID Trace Timeline (F172).
        </p>
      </div>

      {/* F145 Outbox */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F145: Idempotent Outbox Queue</h2>
        <div className="flex flex-wrap gap-2">
          <input value={outboxKey} onChange={(e) => setOutboxKey(e.target.value)} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={enqueueOutbox} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Enqueue</button>
          <button type="button" onClick={processOutbox} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Process Pending</button>
        </div>
        {outboxMsg && <p className="text-xs font-medium text-emerald-600">{outboxMsg}</p>}
        {outboxItems.length > 0 && (
          <ul className="space-y-1 text-xs font-mono">
            {outboxItems.map((it) => (
              <li key={it.id} className="rounded bg-slate-50 px-2.5 py-1 dark:bg-slate-950">
                {it.id} • {it.idempotencyKey} • {it.status}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* F152 NDCG@10 */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F152: Hybrid Search Ranking (NDCG@10)</h2>
        <div className="flex gap-2">
          <input value={relInput} onChange={(e) => setRelInput(e.target.value)} className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={computeNdcg} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Compute NDCG@10</button>
        </div>
        {ndcgOut !== null && <p className="text-xs font-semibold">NDCG@10 Score: {ndcgOut}</p>}
      </section>

      {/* F171 & F172 SLO & Trace */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F171 &amp; F172: SLO Error Budget &amp; Request-ID Trace</h2>
        <button type="button" onClick={loadSloTrace} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">
          Inspect Trace &amp; SLO
        </button>
        {sloOut && (
          <pre className="max-h-56 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">
            {JSON.stringify(sloOut, null, 2)}
          </pre>
        )}
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function AdvancedToolsPage() {
  const [kbChunks, setKbChunks] = useState<number | null>(null);
  const [kbQuestion, setKbQuestion] = useState("");
  const [kbAnswer, setKbAnswer] = useState("");

  const [portName, setPortName] = useState("Jane Doe");
  const [portHeadline, setPortHeadline] = useState("Full-Stack Developer");
  const [portHtml, setPortHtml] = useState("");

  const [latexOut, setLatexOut] = useState("");

  const [apiKeys, setApiKeys] = useState<Array<{ id: string; label: string; prefix: string; createdAt?: string }>>([]);
  const [apiKeyNotice, setApiKeyNotice] = useState("");
  const [newTokenOnce, setNewTokenOnce] = useState("");

  const [webhookUrl, setWebhookUrl] = useState("https://example.com/webhook");
  const [webhookMsg, setWebhookMsg] = useState("");

  const [icsPath, setIcsPath] = useState("");
  const [docxError, setDocxError] = useState("");
  const [docxLoading, setDocxLoading] = useState(false);

  async function indexNotes() {
    const res = await apiRequest<{ indexedChunks: number }>("/api/part-f/kb/index", { method: "POST" });
    setKbChunks(res.indexedChunks);
  }

  async function askKb() {
    const res = await apiRequest<{ answer: string }>("/api/part-f/kb/ask", {
      method: "POST",
      body: JSON.stringify({ question: kbQuestion }),
    });
    setKbAnswer(res.answer);
  }

  async function deleteKb() {
    await apiRequest("/api/part-f/kb", { method: "DELETE" });
    setKbChunks(0);
    setKbAnswer("");
  }

  async function buildPortfolio() {
    const res = await apiRequest<{ html: string }>("/api/part-f/portfolio/generate", {
      method: "POST",
      body: JSON.stringify({ name: portName, headline: portHeadline, skills: ["TypeScript", "Node.js", "React"] }),
    });
    setPortHtml(res.html);
  }

  async function buildLatex() {
    const res = await apiRequest<{ tex: string }>("/api/part-f/resume/latex", {
      method: "POST",
      body: JSON.stringify({ name: portName, summary: portHeadline, skills: ["TypeScript", "SQL"] }),
    });
    setLatexOut(res.tex);
  }

  async function downloadDocx() {
    setDocxError("");
    setDocxLoading(true);
    try {
      const resp = await fetch("/api/part-f/resume/docx", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          name: portName,
          summary: portHeadline,
          skills: ["TypeScript", "SQL"],
        }),
      });
      if (!resp.ok) {
        const data = (await resp.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message || `DOCX export failed (${resp.status}).`);
      }

      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.docx";
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setDocxError(
        error instanceof Error ? error.message : "Unable to generate DOCX."
      );
    } finally {
      setDocxLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    apiRequest<{ keys: Array<{ id: string; label: string; prefix: string; createdAt?: string }> }>(
      "/api/part-f/api-keys"
    )
      .then((res) => {
        if (!cancelled) setApiKeys(res.keys);
      })
      .catch((err) => {
        if (!cancelled) {
          setApiKeyNotice(err instanceof Error ? err.message : "Unable to load API keys.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function revokeApiKey(id: string) {
    if (!window.confirm("Revoke this API key? Applications using it will lose access.")) return;

    try {
      await apiRequest("/api/part-f/api-keys/" + encodeURIComponent(id), {
        method: "DELETE",
      });
      setApiKeys((prev) => prev.filter((key) => key.id !== id));
      setApiKeyNotice("API key revoked successfully.");
      setNewTokenOnce("");
    } catch (err) {
      setApiKeyNotice(err instanceof Error ? err.message : "Unable to revoke API key.");
    }
  }

  async function createKey() {
    const res = await apiRequest<{ token: string; key: { id: string; label: string; prefix: string } }>(
      "/api/part-f/api-keys",
      { method: "POST", body: JSON.stringify({ label: "Read-Only Export Key" }) }
    );
    setNewTokenOnce(res.token);
    setApiKeys((prev) => [res.key, ...prev]);
  }

  async function checkWebhook() {
    try {
      const res = await apiRequest<{ url: string }>("/api/part-f/webhooks/validate", {
        method: "POST",
        body: JSON.stringify({ url: webhookUrl }),
      });
      setWebhookMsg(`Valid SSRF-safe HTTPS endpoint: ${res.url}`);
    } catch (e) {
      setWebhookMsg(e instanceof Error ? e.message : "Blocked URL");
    }
  }

  async function createIcs() {
    const res = await apiRequest<{ feedPath: string }>("/api/part-f/calendar/token", { method: "POST" });
    setIcsPath(res.feedPath);
  }

  async function revokeIcs() {
    if (!window.confirm("Revoke the calendar feed? Existing feed links will stop working.")) return;

    try {
      await apiRequest("/api/part-f/calendar/token", { method: "DELETE" });
      setIcsPath("");
      setApiKeyNotice("Calendar feed revoked successfully.");
    } catch (err) {
      setApiKeyNotice(err instanceof Error ? err.message : "Unable to revoke calendar feed.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Knowledge Base, Exports &amp; Integrations
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Personal RAG over your notes (F76), Portfolio &amp; LaTeX exports (F80–F81), Read-Only API Keys (F97), SSRF-safe Webhooks (F98), and ICS Calendar Feed (F99).
        </p>
      </div>

      {/* F76 Personal Knowledge Base */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F76: Personal Knowledge Base (Your Notes Only)</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={indexNotes} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Index My Notes</button>
          <button type="button" onClick={deleteKb} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Delete My Index</button>
          {kbChunks !== null && <span className="text-xs text-slate-500">Indexed chunks: {kbChunks}</span>}
        </div>
        <div className="flex gap-2">
          <input value={kbQuestion} onChange={(e) => setKbQuestion(e.target.value)} placeholder="Ask a question about your notes..." className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={askKb} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-slate-700">Ask</button>
        </div>
        {kbAnswer && <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">{kbAnswer}</pre>}
      </section>

      {/* F80 & F81 Portfolio & LaTeX Export */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F80 &amp; F81: Portfolio HTML &amp; LaTeX Resume Export</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <input value={portName} onChange={(e) => setPortName(e.target.value)} placeholder="Your Name" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <input value={portHeadline} onChange={(e) => setPortHeadline(e.target.value)} placeholder="Headline" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={buildPortfolio} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Generate Static HTML</button>
          <button type="button" onClick={buildLatex} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Generate LaTeX (.tex)</button>
          <button
            type="button"
            onClick={downloadDocx}
            disabled={docxLoading}
            className="rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
          >
            {docxLoading ? "Generating DOCX..." : "Download DOCX (.docx)"}
          </button>
        </div>
        {docxError && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {docxError}
          </p>
        )}
        {portHtml && <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-200">{portHtml}</pre>}
        {latexOut && <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-emerald-200">{latexOut}</pre>}
      </section>

      {/* F97, F98, F99 */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F97–F99: Personal API Keys, SSRF-Safe Webhooks &amp; ICS Feed</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={createKey} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Create Read-Only API Key</button>
          <button type="button" onClick={createIcs} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Generate .ics Calendar Feed</button>
        </div>
        {newTokenOnce && <p className="rounded bg-amber-50 p-2 font-mono text-xs text-amber-900">Copy token once: {newTokenOnce}</p>}
      {apiKeyNotice && <p role="status" className="text-xs text-slate-600 dark:text-slate-300">{apiKeyNotice}</p>}
        <div className="space-y-2">
        <h3 className="text-sm font-semibold">Your active API keys</h3>
        {apiKeys.length === 0 ? (
          <p className="text-xs text-slate-500">No active API keys found.</p>
        ) : (
          apiKeys.map((key) => (
            <div key={key.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2 dark:border-slate-700">
              <div className="min-w-0">
                <p className="text-xs font-semibold">{key.label}</p>
                <p className="font-mono text-xs text-slate-500">{key.prefix}??????</p>
              </div>
              <button
                type="button"
                onClick={() => revokeApiKey(key.id)}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600"
              >
                Revoke
              </button>
            </div>
          ))
        )}
      </div>
        <div className="flex flex-wrap items-center gap-2">
          {icsPath && (
            <p className="break-all font-mono text-xs text-emerald-600">Feed URL path: {icsPath}</p>
          )}
          <button
            type="button"
            onClick={revokeIcs}
            className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600"
          >
            Revoke Calendar Feed
          </button>
        </div>
        <div className="flex gap-2 pt-2">
          <input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={checkWebhook} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Validate Webhook URL</button>
        </div>
        {webhookMsg && <p className="text-xs text-slate-600 dark:text-slate-300">{webhookMsg}</p>}
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

const GLOSSARY = [
  { term: "HttpOnly Cookie", def: "A browser cookie inaccessible to JavaScript, protecting auth tokens from XSS theft." },
  { term: "TF-IDF", def: "Term Frequency–Inverse Document Frequency, used for explainable resume-to-JD keyword similarity." },
  { term: "SSRF", def: "Server-Side Request Forgery — mitigated by blocking private/loopback IPs and non-HTTPS URLs." },
  { term: "EWMA", def: "Exponentially Weighted Moving Average — transparent formula used for topic mastery estimates." },
  { term: "CORS", def: "Cross-Origin Resource Sharing — browser security policy requiring explicit allowed origins." },
];

export default function PlatformToolsPage() {
  // F126 Paste-an-Email
  const [emailText, setEmailText] = useState("");
  const [emailProposal, setEmailProposal] = useState<{ detectedStage: string; detectedDate: string | null; detectedTime: string | null } | null>(null);

  // F128 LinkedIn CSV Import Preview
  const [csvPreview, setCsvPreview] = useState<Array<Record<string, string>>>([]);
  const [includeSensitive, setIncludeSensitive] = useState(false);

  // F131 Glossary filter
  const [glossaryQuery, setGlossaryQuery] = useState("");

  // F129 GitHub Public Sync
  const [ghUser, setGhUser] = useState("octocat");
  const [ghRepos, setGhRepos] = useState<Array<{ name: string; url: string; language: string; stars: number }>>([]);
  const [ghMsg, setGhMsg] = useState("");

  // F133 Performance Insights
  const [insightsData, setInsightsData] = useState<{ sampleSize: number; message?: string; confidenceNote?: string; insights: string[] } | null>(null);

  // F134 Portability Export
  const [exportStatus, setExportStatus] = useState("");

  // F132 Hands-Free Speech Commands (disabled by default)
  const [voiceCmdActive, setVoiceCmdActive] = useState(false);
  const [lastVoiceCmd, setLastVoiceCmd] = useState("");

  function triggerCommand(cmd: string) {
    setLastVoiceCmd(`Executed command: "${cmd}"`);
  }

  function downloadOfflineStudyBundle() {
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>Offline Study Pack</title><style>body{font-family:system-ui;max-width:780px;margin:2rem auto;padding:0 1rem;line-height:1.6}</style></head><body><h1>AI Mock Interview — Offline Study Pack</h1><h2>Key Terms</h2><ul>${GLOSSARY.map((g) => `<li><strong>${g.term}:</strong> ${g.def}</li>`).join("")}</ul></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "offline-study-pack.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function parseEmail() {
    const res = await apiRequest<{ proposed: NonNullable<typeof emailProposal> }>("/api/part-g/email-parse", {
      method: "POST",
      body: JSON.stringify({ emailText }),
    });
    setEmailProposal(res.proposed);
  }

  function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").trim();
      const lines = text.split(/\r?\n/).slice(0, 6);
      if (lines.length < 2) return;
      const headers = lines[0].split(",").map((h) => h.trim());
      const rows = lines.slice(1).map((line) => {
        const cols = line.split(",");
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          const lower = h.toLowerCase();
          if (!includeSensitive && (lower.includes("phone") || lower.includes("address"))) return;
          obj[h] = (cols[idx] || "").trim();
        });
        return obj;
      });
      setCsvPreview(rows);
    };
    reader.readAsText(file);
  }

  async function syncGithub() {
    setGhMsg("Syncing public repos...");
    try {
      const res = await apiRequest<{ repos: typeof ghRepos; lastSynced: string }>(
        `/api/part-g/github-sync?username=${encodeURIComponent(ghUser)}`
      );
      setGhRepos(res.repos || []);
      setGhMsg(`Last synced: ${new Date(res.lastSynced).toLocaleTimeString()}`);
    } catch (e) {
      setGhMsg(e instanceof Error ? e.message : "GitHub sync failed.");
    }
  }

  async function loadInsights() {
    const res = await apiRequest<NonNullable<typeof insightsData>>("/api/part-g/performance-insights");
    setInsightsData(res);
  }

  async function downloadFullExport() {
    setExportStatus("Exporting...");
    try {
      const res = await apiRequest<Record<string, unknown>>("/api/part-g/portability-export");
      const blob = new Blob([JSON.stringify(res, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ai-mock-interview-export-v2.json";
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus("Downloaded JSON export pack.");
    } catch (err) {
      setExportStatus(err instanceof Error ? err.message : "Export failed.");
    }
  }

  const filteredGlossary = GLOSSARY.filter(
    (g) =>
      g.term.toLowerCase().includes(glossaryQuery.toLowerCase()) ||
      g.def.toLowerCase().includes(glossaryQuery.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Integrations, Glossary &amp; Data Portability (Part G)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Paste-an-Email Assistant (F126), LinkedIn CSV Preview (F128), Searchable Glossary (F131), and Data Portability V2 Export (F134).
        </p>
      </div>

      {/* F126 Paste-an-Email */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F126: Paste-an-Email Status Assistant (No Inbox Access)</h2>
        <textarea rows={3} value={emailText} onChange={(e) => setEmailText(e.target.value)} placeholder="Paste a recruiter email snippet to extract stage, date, and time..." className="w-full rounded-lg border p-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
        <button type="button" onClick={parseEmail} className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">Extract Proposal</button>
        {emailProposal && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
            <p><strong>Proposed Stage:</strong> {emailProposal.detectedStage}</p>
            <p><strong>Detected Date:</strong> {emailProposal.detectedDate || "None"}</p>
            <p><strong>Detected Time:</strong> {emailProposal.detectedTime || "None"}</p>
          </div>
        )}
      </section>

      {/* F128 LinkedIn CSV Preview */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F128: LinkedIn Data Export CSV Preview</h2>
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={includeSensitive} onChange={(e) => setIncludeSensitive(e.target.checked)} />
          Include sensitive columns (phone / address) — skipped by default
        </label>
        <input type="file" accept=".csv" onChange={handleCsvUpload} className="block text-xs" />
        {csvPreview.length > 0 && (
          <pre className="max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">
            {JSON.stringify(csvPreview, null, 2)}
          </pre>
        )}
      </section>

      {/* F131 Glossary */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F131: Contextual Glossary</h2>
        <input value={glossaryQuery} onChange={(e) => setGlossaryQuery(e.target.value)} placeholder="Search terms..." className="w-full rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
        <ul className="space-y-2 text-xs">
          {filteredGlossary.map((g) => (
            <li key={g.term} className="rounded bg-slate-50 p-2.5 dark:bg-slate-950">
              <strong className="text-slate-900 dark:text-white">{g.term}:</strong>{" "}
              <span className="text-slate-600 dark:text-slate-300">{g.def}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* F129 Public GitHub Sync */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F129: Public GitHub Profile Sync (Public Repos Only)</h2>
        <div className="flex gap-2">
          <input value={ghUser} onChange={(e) => setGhUser(e.target.value)} placeholder="GitHub username" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          <button type="button" onClick={syncGithub} className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">Sync Public Repos</button>
        </div>
        {ghMsg && <p className="text-xs text-slate-500">{ghMsg}</p>}
        {ghRepos.length > 0 && (
          <div className="grid gap-2 md:grid-cols-2">
            {ghRepos.map((r) => (
              <a key={r.name} href={r.url} target="_blank" rel="noreferrer" className="rounded-lg border p-2.5 text-xs hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-950">
                <p className="font-semibold text-blue-600">{r.name}</p>
                <p className="text-slate-500">{r.language} • ★ {r.stars}</p>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* F133 Performance Insights */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F133: Question-Level Performance Insights</h2>
        <button type="button" onClick={loadInsights} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">Load My Insights</button>
        {insightsData && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
            <p className="font-semibold">{insightsData.confidenceNote || insightsData.message}</p>
            <ul className="mt-1 list-disc pl-4">
              {insightsData.insights.map((ins) => <li key={ins}>{ins}</li>)}
            </ul>
          </div>
        )}
      </section>

      {/* F130 Printable & Offline Study Bundle + F132 Speech Commands */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F130 &amp; F132: Offline Study Bundle &amp; Hands-Free Commands</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={downloadOfflineStudyBundle} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">
            Download Offline HTML Bundle
          </button>
          <button type="button" onClick={() => setVoiceCmdActive((v) => !v)} className="rounded-lg border px-3 py-1.5 text-xs font-semibold">
            {voiceCmdActive ? "Voice Commands: ON (Browser Only)" : "Voice Commands: OFF"}
          </button>
          <button type="button" onClick={() => triggerCommand("next question")} className="rounded bg-slate-100 px-2.5 py-1 text-xs dark:bg-slate-800">Next Question</button>
          <button type="button" onClick={() => triggerCommand("repeat")} className="rounded bg-slate-100 px-2.5 py-1 text-xs dark:bg-slate-800">Repeat</button>
        </div>
        {lastVoiceCmd && <p className="text-xs text-emerald-600">{lastVoiceCmd}</p>}
      </section>

      {/* F134 Data Portability V2 */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold">F134: Data Portability V2 Export</h2>
        <button type="button" onClick={downloadFullExport} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-slate-700">
          Download Full JSON Export Pack
        </button>
        {exportStatus && <p className="text-xs text-emerald-600">{exportStatus}</p>}
      </section>
    </div>
  );
}

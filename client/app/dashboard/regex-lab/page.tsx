"use client";

import { useMemo, useState } from "react";

interface MatchItem {
  index: number;
  fullMatch: string;
  groups: string[];
}

const EXERCISES = [
  { label: "Email-like pattern", pattern: "([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})", flags: "g", sample: "Contact jane.doe@example.com or support@acme.org today." },
  { label: "Dates (YYYY-MM-DD)", pattern: "(\\d{4})-(\\d{2})-(\\d{2})", flags: "g", sample: "Release: 2026-12-06, Review: 2026-12-15" },
  { label: "Backtracking Bomb Demo", pattern: "(a+)+$", flags: "", sample: "aaaaaaaaaaaaaaaaaaaaaaaaaaaa!" },
];

function explainTokens(pattern: string): Array<{ token: string; meaning: string }> {
  const src = pattern.slice(0, 500);
  const tokens: Array<{ token: string; meaning: string }> = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\" && i + 1 < src.length) {
      const next = src[i + 1];
      const map: Record<string, string> = {
        d: "Any digit (0-9)",
        D: "Any non-digit",
        w: "Word character (letter, digit, _)",
        W: "Non-word character",
        s: "Whitespace",
        S: "Non-whitespace",
        b: "Word boundary",
      };
      tokens.push({ token: `\\${next}`, meaning: map[next] || `Escaped literal '${next}'` });
      i += 2;
      continue;
    }
    if (ch === "^") tokens.push({ token: "^", meaning: "Start of string (or line with /m)" });
    else if (ch === "$") tokens.push({ token: "$", meaning: "End of string (or line with /m)" });
    else if (ch === ".") tokens.push({ token: ".", meaning: "Any single character (except newline)" });
    else if (ch === "+") tokens.push({ token: "+", meaning: "1 or more of previous token" });
    else if (ch === "*") tokens.push({ token: "*", meaning: "0 or more of previous token" });
    else if (ch === "?") tokens.push({ token: "?", meaning: "0 or 1 of previous token (optional)" });
    else if (ch === "|") tokens.push({ token: "|", meaning: "Alternation (OR)" });
    else if (ch === "(") tokens.push({ token: "(", meaning: "Start of capture group" });
    else if (ch === ")") tokens.push({ token: ")", meaning: "End of capture group" });
    else if (ch === "[" || ch === "{") {
      const close = ch === "[" ? "]" : "}";
      const end = src.indexOf(close, i + 1);
      if (end !== -1) {
        const sub = src.slice(i, end + 1);
        tokens.push({
          token: sub,
          meaning: ch === "[" ? `Character class ${sub}` : `Quantifier ${sub} repetitions`,
        });
        i = end + 1;
        continue;
      }
      tokens.push({ token: ch, meaning: `Literal '${ch}'` });
    } else {
      tokens.push({ token: ch, meaning: `Literal '${ch}'` });
    }
    i += 1;
  }
  return tokens;
}

export default function RegexLabPage() {
  const [pattern, setPattern] = useState(EXERCISES[0].pattern);
  const [flags, setFlags] = useState(EXERCISES[0].flags);
  const [sample, setSample] = useState(EXERCISES[0].sample);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  const tokens = useMemo(() => explainTokens(pattern), [pattern]);

  function runRegexInWorker() {
    setRunning(true);
    setError("");
    setMatches([]);

    const workerCode = `
      self.onmessage = function(e) {
        try {
          var re = new RegExp(e.data.pattern, e.data.flags);
          var text = e.data.sample;
          var out = [];
          if (e.data.flags.indexOf('g') !== -1) {
            var m;
            var guard = 0;
            while ((m = re.exec(text)) !== null && guard < 200) {
              out.push({ index: m.index, fullMatch: m[0], groups: m.slice(1) });
              if (m[0].length === 0) re.lastIndex++;
              guard++;
            }
          } else {
            var single = re.exec(text);
            if (single) out.push({ index: single.index, fullMatch: single[0], groups: single.slice(1) });
          }
          self.postMessage({ ok: true, matches: out });
        } catch (err) {
          self.postMessage({ ok: false, error: err && err.message ? err.message : 'Invalid regex' });
        }
      };
    `;
    const blob = new Blob([workerCode], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      setRunning(false);
      setError("Stopped after 500ms: possible catastrophic backtracking (ReDoS). Simplify nested quantifiers like (a+)+.");
    }, 500);

    worker.onmessage = (ev) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      setRunning(false);
      if (ev.data.ok) {
        setMatches(ev.data.matches || []);
      } else {
        setError(ev.data.error || "Invalid regular expression.");
      }
    };

    worker.postMessage({ pattern, flags, sample });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Regex Lab</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Test regular expressions safely inside an isolated Web Worker with a 500ms backtracking timeout guard.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {EXERCISES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => {
              setPattern(ex.pattern);
              setFlags(ex.flags);
              setSample(ex.sample);
              setMatches([]);
              setError("");
            }}
            className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            {ex.label}
          </button>
        ))}
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Pattern</label>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Flags</label>
            <input
              type="text"
              value={flags}
              onChange={(e) => setFlags(e.target.value.replace(/[^gimsuyd]/g, ""))}
              placeholder="gim"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Test String</label>
          <textarea
            rows={4}
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <button
          type="button"
          onClick={runRegexInWorker}
          disabled={running || !pattern}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {running ? "Running in Worker..." : "Test Pattern"}
        </button>
        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
            Matches &amp; Capture Groups ({matches.length})
          </h2>
          {matches.length === 0 ? (
            <p className="text-sm text-slate-500">Click &ldquo;Test Pattern&rdquo; to inspect matches.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2">Index</th>
                  <th className="py-2">Full Match</th>
                  <th className="py-2">Groups</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((m, idx) => (
                  <tr key={`${m.index}-${idx}`} className="border-b border-slate-100 dark:border-slate-800/60">
                    <td className="py-2 font-mono">{m.index}</td>
                    <td className="py-2 font-mono text-emerald-700 dark:text-emerald-300">{m.fullMatch}</td>
                    <td className="py-2 font-mono text-slate-600 dark:text-slate-300">
                      {m.groups.length ? m.groups.join(" | ") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
            Token-by-Token Explanation
          </h2>
          <ul className="max-h-72 space-y-1.5 overflow-auto text-xs">
            {tokens.map((t, idx) => (
              <li key={`${t.token}-${idx}`} className="flex items-center gap-3 rounded bg-slate-50 px-2.5 py-1.5 dark:bg-slate-950">
                <code className="min-w-[48px] font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {t.token}
                </code>
                <span className="text-slate-700 dark:text-slate-300">{t.meaning}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

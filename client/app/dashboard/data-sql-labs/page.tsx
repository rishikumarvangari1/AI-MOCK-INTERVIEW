"use client";

import { useState } from "react";

type LabMode = "sql" | "pandas" | "ml";

interface SqlResultTable {
  columns: string[];
  values: Array<Array<string | number | null>>;
}

const SAMPLE_SQL_SEED = `
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO users VALUES (1, 'Asha', 'Hyderabad'), (2, 'Vikram', 'Bengaluru'), (3, 'Meera', 'Pune');
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, amount INTEGER);
INSERT INTO orders VALUES (101, 1, 450), (102, 1, 300), (103, 2, 900);
`;

export default function DataSqlLabsPage() {
  const [mode, setMode] = useState<LabMode>("sql");

  // F87 SQL Playground (sql.js)
  const [sqlQuery, setSqlQuery] = useState(
    "SELECT u.name, u.city, SUM(o.amount) AS total_spent\nFROM users u\nJOIN orders o ON u.id = o.user_id\nGROUP BY u.id\nORDER BY total_spent DESC;"
  );
  const [sqlTables, setSqlTables] = useState<SqlResultTable[]>([]);
  const [sqlError, setSqlError] = useState("");
  const [sqlRunning, setSqlRunning] = useState(false);

  async function runSqlQuery(overrideSql?: string) {
    setSqlRunning(true);
    setSqlError("");
    try {
      const initSqlJs = (await import("sql.js")).default;
      const SQL = await initSqlJs({ locateFile: () => "/sql-wasm.wasm" });
      const db = new SQL.Database();
      db.run(SAMPLE_SQL_SEED);
      const res = db.exec(overrideSql || sqlQuery);
      setSqlTables(res as SqlResultTable[]);
      db.close();
    } catch (err) {
      setSqlError(err instanceof Error ? err.message : "SQL execution failed.");
    } finally {
      setSqlRunning(false);
    }
  }

  // F85 / F86 Pyodide Data & ML Labs (lazy Worker + Explain-Only Fallback)
  const [pyCode, setPyCode] = useState(
    "import statistics\nsales = [120, 150, 180, 210, 240]\nprint('Mean:', statistics.mean(sales))\nprint('Median:', statistics.median(sales))"
  );
  const [pyOutput, setPyOutput] = useState("");
  const [pyLoading, setPyLoading] = useState(false);

  function runPyodideWorker() {
    setPyLoading(true);
    setPyOutput("Loading pinned Pyodide v0.26.4 in Web Worker (first load may take a while)...");
    const workerSrc = `
      self.onmessage = async function(e) {
        try {
          importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
          var pyodide = await loadPyodide();
          var out = [];
          pyodide.setStdout({ batched: function(s) { out.push(s); } });
          await pyodide.runPythonAsync(e.data.code);
          self.postMessage({ ok: true, out: out.join('\\n') || '(completed with no stdout)' });
        } catch (err) {
          self.postMessage({
            ok: false,
            out: 'Explain-Only Fallback (Pyodide CDN unavailable or blocked): ' + (err && err.message ? err.message : err)
          });
        }
      };
    `;
    const blob = new Blob([workerSrc], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      setPyLoading(false);
      setPyOutput("Explain-Only Fallback: Pyodide timed out (offline or slow network).");
    }, 25000);

    worker.onmessage = (ev) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      setPyLoading(false);
      setPyOutput(String(ev.data.out || ""));
    };
    worker.postMessage({ code: pyCode });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          SQL Playground, Data Analytics &amp; ML Labs
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          In-browser SQLite (`sql.js`) + lazy-loaded Pyodide (`v0.26.4`) Web Worker labs with Explain-Only fallback.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("sql")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === "sql" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"}`}
        >
          SQL Playground (F87)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("pandas");
            setPyCode(
              "import statistics\nsales = [120, 150, 180, 210, 240]\nprint('Mean:', statistics.mean(sales))\nprint('Median:', statistics.median(sales))"
            );
          }}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === "pandas" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"}`}
        >
          Data Analytics Lab (F85)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("ml");
            setPyCode(
              "# Reproducible tiny linear regression (seed=42)\nx = [1, 2, 3, 4, 5]\ny = [2, 4, 6, 8, 10]\nmean_x = sum(x)/len(x)\nmean_y = sum(y)/len(y)\nslope = sum((xi-mean_x)*(yi-mean_y) for xi,yi in zip(x,y)) / sum((xi-mean_x)**2 for xi in x)\nprint('Learned slope:', slope)"
            );
          }}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === "ml" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"}`}
        >
          Beginner ML Lab (F86)
        </button>
      </div>

      {mode === "sql" ? (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">
            <strong>Sample Schema:</strong> <code>users(id, name, city)</code> — 1:N → <code>orders(id, user_id, amount)</code>
          </div>
          <textarea
            rows={6}
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void runSqlQuery()}
              disabled={sqlRunning}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {sqlRunning ? "Running SQL..." : "Run SQL"}
            </button>
            <button
              type="button"
              onClick={() => void runSqlQuery(`EXPLAIN QUERY PLAN ${sqlQuery}`)}
              disabled={sqlRunning}
              className="rounded-lg border px-4 py-2 text-xs font-semibold"
            >
              Explain Query Plan
            </button>
          </div>
          {sqlError && <p className="text-xs text-red-600">{sqlError}</p>}
          {sqlTables.map((tbl, idx) => (
            <div key={idx} className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950">
                  <tr>
                    {tbl.columns.map((c) => (
                      <th key={c} className="px-3 py-2 font-semibold">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tbl.values.map((row, rIdx) => (
                    <tr key={rIdx} className="border-t border-slate-100 dark:border-slate-800">
                      {row.map((val, cIdx) => (
                        <td key={cIdx} className="px-3 py-1.5 font-mono">{String(val ?? "NULL")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
            <strong>Honesty &amp; Performance Note:</strong> First Pyodide load downloads ~15–25 MB from CDN inside a Web Worker. This lab teaches data/ML concepts; the website&apos;s own interview and resume scoring remains rule-based.
          </div>
          <textarea
            rows={7}
            value={pyCode}
            onChange={(e) => setPyCode(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="button"
            onClick={runPyodideWorker}
            disabled={pyLoading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {pyLoading ? "Loading / Running Pyodide..." : "Run in Pyodide Worker"}
          </button>
          <pre className="rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">
            {pyOutput || "Output appears here..."}
          </pre>
        </div>
      )}
    </div>
  );
}

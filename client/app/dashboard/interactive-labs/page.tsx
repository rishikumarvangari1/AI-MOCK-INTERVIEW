"use client";

import { useRef, useState } from "react";
import StructuredPracticalLabs from "@/components/StructuredPracticalLabs";

type LabTab =
  | "structured"
  | "code"
  | "algo"
  | "bigo"
  | "git"
  | "terminal"
  | "debug"
  | "review"
  | "notebook"
  | "recording"
  | "canvas"
  | "projects"
  | "explain";

export default function InteractiveLabsPage() {
  const [tab, setTab] = useState<LabTab>("structured");

  // F37 / F82 Code Runner in Web Worker
  const [code, setCode] = useState(
    "function sumEven(arr) {\n  let total = 0;\n  for (const n of arr) {\n    if (n % 2 === 0) total += n;\n  }\n  return total;\n}\nconsole.log('Result:', sumEven([1, 2, 3, 4, 6]));"
  );
  const [codeOutput, setCodeOutput] = useState("");

  function runCodeWorker() {
    setCodeOutput("Running...");
    const workerSrc = `
      self.fetch = undefined;
      self.XMLHttpRequest = undefined;
      self.onmessage = function(e) {
        var logs = [];
        var console = { log: function() { logs.push([].slice.call(arguments).join(' ')); } };
        try {
          var fn = new Function('console', e.data.code);
          fn(console);
          self.postMessage({ ok: true, out: logs.join('\\n') || '(no output)' });
        } catch (err) {
          self.postMessage({ ok: false, out: 'Error: ' + (err && err.message ? err.message : err) });
        }
      };
    `;
    const blob = new Blob([workerSrc], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      setCodeOutput("Stopped after 1000ms timeout (possible infinite loop).");
    }, 1000);
    worker.onmessage = (ev) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      setCodeOutput(String(ev.data.out || ""));
    };
    worker.postMessage({ code });
  }

  // F83 Algorithm Visualiser (Bubble Sort)
  const [algoInput, setAlgoInput] = useState("5, 2, 8, 1, 4");
  const [algoSteps, setAlgoSteps] = useState<string[]>([]);
  const [algoIdx, setAlgoIdx] = useState(0);

  function buildBubbleSteps() {
    const arr = algoInput
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n))
      .slice(0, 12);
    const steps: string[] = [`Initial: [${arr.join(", ")}]`];
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push(`Swap index ${j} & ${j + 1} -> [${arr.join(", ")}]`);
        }
      }
    }
    steps.push(`Sorted: [${arr.join(", ")}]`);
    setAlgoSteps(steps);
    setAlgoIdx(0);
  }

  // F84 Big-O Quiz
  const [bigOChoice, setBigOChoice] = useState("");
  const [bigOFeedback, setBigOFeedback] = useState("");

  // F89 Git Simulator
  const [gitCmd, setGitCmd] = useState("commit -m \"Initial commit\"");
  const [gitBranch, setGitBranch] = useState("main");
  const [gitCommits, setGitCommits] = useState<Array<{ id: string; branch: string; msg: string }>>([
    { id: "c0a1b2", branch: "main", msg: "repo initialized" },
  ]);
  const [gitLog, setGitLog] = useState("Repository ready on branch main.");

  function runGitCmd() {
    const parts = gitCmd.trim().split(/\s+/);
    const sub = parts[0];
    if (sub === "branch" && parts[1]) {
      setGitBranch(parts[1]);
      setGitLog(`Created and switched to branch '${parts[1]}'.`);
    } else if ((sub === "checkout" || sub === "switch") && parts[1]) {
      setGitBranch(parts[1]);
      setGitLog(`Switched to branch '${parts[1]}'.`);
    } else if (sub === "commit") {
      const msg = gitCmd.replace(/^commit\s*(-m\s*)?/i, "").replace(/["']/g, "") || "update";
      const id = Math.random().toString(16).slice(2, 8);
      setGitCommits((prev) => [{ id, branch: gitBranch, msg }, ...prev]);
      setGitLog(`[${gitBranch} ${id}] ${msg}`);
    } else if (sub === "status") {
      setGitLog(`On branch ${gitBranch}. ${gitCommits.length} commit(s) recorded.`);
    } else {
      setGitLog("Supported subset: commit -m \"msg\", branch <name>, checkout <name>, status.");
    }
  }

  // F90 Terminal Simulator
  const [termCmd, setTermCmd] = useState("ls");
  const [fsFiles, setFsFiles] = useState<Record<string, string>>({
    "README.md": "Welcome to the Linux Basics Sandbox.",
    "notes.txt": "Practice ls, cat, mkdir, echo, wc.",
  });
  const [termOut, setTermOut] = useState("Type a command: ls, pwd, cat README.md, echo hi, wc notes.txt");

  function runTerminalCmd() {
    const trimmed = termCmd.trim();
    const [cmd, ...rest] = trimmed.split(/\s+/);
    if (cmd === "pwd") setTermOut("/home/learner/sandbox");
    else if (cmd === "ls") setTermOut(Object.keys(fsFiles).join("  "));
    else if (cmd === "cat") setTermOut(fsFiles[rest[0]] ?? `cat: ${rest[0] || ""}: No such file`);
    else if (cmd === "echo") setTermOut(rest.join(" "));
    else if (cmd === "wc") {
      const content = fsFiles[rest[0]];
      setTermOut(content ? `${content.split(/\s+/).length} words` : "File not found");
    } else if (cmd === "touch" && rest[0]) {
      setFsFiles((prev) => ({ ...prev, [rest[0]]: "" }));
      setTermOut(`Created ${rest[0]}`);
    } else {
      setTermOut(`Unsupported command '${cmd}'. Safe subset: pwd, ls, cat, echo, wc, touch.`);
    }
  }

  // F92 Debugging Puzzle
  const [bugCode, setBugCode] = useState(
    "function maxNum(arr) {\n  let m = 0;\n  for (const x of arr) {\n    if (x > m) m = x;\n  }\n  return m;\n}"
  );
  const [bugResult, setBugResult] = useState("");

  function testBugFix() {
    try {
      const fn = new Function(`${bugCode}; return maxNum([-5, -2, -9]);`);
      const out = fn();
      setBugResult(
        out === -2
          ? "PASSED! Fixed negative-number edge case (expected -2)."
          : `FAILED: maxNum([-5, -2, -9]) returned ${out}, expected -2.`
      );
    } catch (e) {
      setBugResult(`Syntax/Runtime error: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // F93 Code Review Practice
  const [reviewComment, setReviewComment] = useState("");
  const [reviewFeedback, setReviewFeedback] = useState("");

  function checkReview() {
    const lower = reviewComment.toLowerCase();
    const hits = [];
    if (lower.includes("sql") || lower.includes("injection") || lower.includes("parameter")) hits.push("SQL injection risk");
    if (lower.includes("null") || lower.includes("undefined") || lower.includes("check")) hits.push("Missing null check");
    setReviewFeedback(
      hits.length > 0
        ? `Great catch! You identified: ${hits.join(", ")}.`
        : "Hint: Look at how user input is interpolated into the SQL string and whether `user` can be null."
    );
  }

  // F95 Notebook Export
  const [nbCell, setNbCell] = useState("const x = 6 * 7;\nconsole.log(x);");
  function exportIpynb() {
    const ipynb = {
      nbformat: 4,
      nbformat_minor: 5,
      metadata: { language_info: { name: "javascript" } },
      cells: [
        { cell_type: "markdown", metadata: {}, source: ["# Practice Notebook\n"] },
        { cell_type: "code", execution_count: null, metadata: {}, outputs: [], source: [nbCell] },
      ],
    };
    const blob = new Blob([JSON.stringify(ipynb, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "practice-notebook.ipynb";
    a.click();
    URL.revokeObjectURL(url);
  }

  // F96 Local-only MediaRecorder Self-Review
  const [recUrl, setRecUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recError, setRecError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);

  async function startLocalRecording() {
    setRecError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      const mr = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "video/webm" });
        setRecUrl(URL.createObjectURL(blob));
      };
      recorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      setRecError("Camera/microphone permission denied or unavailable.");
    }
  }

  function stopLocalRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  // F52 System Design JSON Canvas
  const [nodes, setNodes] = useState<Array<{ id: string; label: string }>>([
    { id: "n1", label: "Client" },
    { id: "n2", label: "API Gateway" },
    { id: "n3", label: "Database" },
  ]);
  const [newNodeLabel, setNewNodeLabel] = useState("");

  const tabs: Array<{ id: LabTab; label: string }> = [
    { id: "structured", label: "Hands-On Domain Labs (59)" },
    { id: "code", label: "Code Runner (F37/F82)" },
    { id: "algo", label: "Algo Visualiser (F83)" },
    { id: "bigo", label: "Big-O Trainer (F84)" },
    { id: "git", label: "Git Simulator (F89)" },
    { id: "terminal", label: "Terminal (F90)" },
    { id: "debug", label: "Find the Bug (F92)" },
    { id: "review", label: "Code Review (F93)" },
    { id: "notebook", label: "Notebook .ipynb (F95)" },
    { id: "recording", label: "Local Self-Review (F96)" },
    { id: "canvas", label: "Design Canvas (F52)" },
    { id: "projects", label: "Project Ideas & Mini-Projects (F57/F58)" },
    { id: "explain", label: "Explain Another Way (F59)" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Interactive Practice Labs
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Browser-sandboxed coding, algorithms, Git, Linux terminal, debugging, code review, notebooks, local recording, and design canvas.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === t.id
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {tab === "structured" && <StructuredPracticalLabs />}

      {tab === "code" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Sandboxed JS Code Runner (Web Worker)</h2>
            <textarea
              rows={8}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button type="button" onClick={runCodeWorker} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
              Run in Worker
            </button>
            <pre className="rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">{codeOutput || "Output appears here..."}</pre>
          </div>
        )}

        {tab === "algo" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Bubble Sort Step-by-Step Visualiser</h2>
            <div className="flex gap-2">
              <input value={algoInput} onChange={(e) => setAlgoInput(e.target.value)} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button type="button" onClick={buildBubbleSteps} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Generate Steps</button>
            </div>
            {algoSteps.length > 0 && (
              <div className="space-y-2">
                <p className="rounded-lg bg-slate-100 p-3 font-mono text-sm dark:bg-slate-800">{algoSteps[algoIdx]}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAlgoIdx((i) => Math.max(0, i - 1))} className="rounded border px-3 py-1 text-xs">Prev</button>
                  <button type="button" onClick={() => setAlgoIdx((i) => Math.min(algoSteps.length - 1, i + 1))} className="rounded border px-3 py-1 text-xs">Next</button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "bigo" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Big-O Complexity Quiz</h2>
            <pre className="rounded-lg bg-slate-950 p-3 text-xs text-slate-200">{`for (let i = 0; i < n; i++) {\n  for (let j = 0; j < n; j++) count++;\n}`}</pre>
            <div className="flex flex-wrap gap-2">
              {["O(1)", "O(n)", "O(n log n)", "O(n^2)"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setBigOChoice(opt);
                    setBigOFeedback(opt === "O(n^2)" ? "Correct! Nested loops over n give quadratic O(n^2) time." : "Not quite — count how many times the inner loop executes.");
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${bigOChoice === opt ? "border-blue-600 bg-blue-50 text-blue-700" : ""}`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {bigOFeedback && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{bigOFeedback}</p>}
          </div>
        )}

        {tab === "git" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">In-Memory Git Simulator (Branch: {gitBranch})</h2>
            <div className="flex gap-2">
              <input value={gitCmd} onChange={(e) => setGitCmd(e.target.value)} className="flex-1 rounded-lg border px-3 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button type="button" onClick={runGitCmd} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Run Git</button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{gitLog}</p>
            <ul className="space-y-1 text-xs font-mono">
              {gitCommits.map((c) => (
                <li key={c.id} className="rounded bg-slate-50 px-2 py-1 dark:bg-slate-800">{c.id} ({c.branch}) — {c.msg}</li>
              ))}
            </ul>
          </div>
        )}

        {tab === "terminal" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Simulated Linux Terminal (No Real Shell)</h2>
            <div className="flex gap-2">
              <input value={termCmd} onChange={(e) => setTermCmd(e.target.value)} className="flex-1 rounded-lg border px-3 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button type="button" onClick={runTerminalCmd} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">Execute</button>
            </div>
            <pre className="rounded-lg bg-slate-950 p-3 text-xs text-emerald-300">{termOut}</pre>
          </div>
        )}

        {tab === "debug" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Find the Bug: Fix maxNum for Negative Numbers</h2>
            <textarea rows={7} value={bugCode} onChange={(e) => setBugCode(e.target.value)} className="w-full rounded-lg border p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
            <button type="button" onClick={testBugFix} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Run Hidden Test</button>
            {bugResult && <p className="text-xs font-semibold">{bugResult}</p>}
          </div>
        )}

        {tab === "review" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Code Review Practice</h2>
            <pre className="rounded-lg bg-slate-950 p-3 text-xs text-amber-200">{`app.get('/user', async (req, res) => {\n  const user = await db.query("SELECT * FROM users WHERE id = " + req.query.id);\n  res.json({ name: user.name });\n});`}</pre>
            <input
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Write your review comment (spot security & null bugs)..."
              className="w-full rounded-lg border px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button type="button" onClick={checkReview} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Submit Review</button>
            {reviewFeedback && <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{reviewFeedback}</p>}
          </div>
        )}

        {tab === "notebook" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Notebook Workspace (.ipynb Export)</h2>
            <textarea rows={6} value={nbCell} onChange={(e) => setNbCell(e.target.value)} className="w-full rounded-lg border p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
            <button type="button" onClick={exportIpynb} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Export .ipynb</button>
          </div>
        )}

        {tab === "recording" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Local-Only Self-Review Recording (Zero Upload)</h2>
            <p className="text-xs text-slate-500">Recordings stay strictly in browser memory (Object URL) and vanish when you delete or close the tab.</p>
            <div className="flex gap-2">
              {!recording ? (
                <button type="button" onClick={startLocalRecording} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Start Recording</button>
              ) : (
                <button type="button" onClick={stopLocalRecording} className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white">Stop Recording</button>
              )}
              {recUrl && (
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(recUrl);
                    setRecUrl(null);
                  }}
                  className="rounded-lg border px-4 py-2 text-xs font-semibold"
                >
                  Delete Now
                </button>
              )}
            </div>
            {recError && <p className="text-xs text-red-600">{recError}</p>}
            {recUrl && <video src={recUrl} controls className="max-h-64 rounded-lg border" />}
          </div>
        )}

        {tab === "canvas" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">System Design JSON Canvas</h2>
            <div className="flex gap-2">
              <input value={newNodeLabel} onChange={(e) => setNewNodeLabel(e.target.value)} placeholder="Add component box (e.g. Redis Cache)" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button
                type="button"
                onClick={() => {
                  if (!newNodeLabel.trim()) return;
                  setNodes((prev) => [...prev, { id: `n${prev.length + 1}`, label: newNodeLabel.trim() }]);
                  setNewNodeLabel("");
                }}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Add Box
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 p-4 dark:bg-slate-950">
              {nodes.map((n, idx) => (
                <div key={n.id} className="flex items-center gap-2">
                  <span className="rounded-lg border border-blue-500 bg-white px-3 py-2 text-xs font-semibold dark:bg-slate-900">{n.label}</span>
                  {idx < nodes.length - 1 && <span className="text-slate-400">→</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "projects" && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-semibold">Guided Mini-Projects &amp; Project Ideas (F57 / F58)</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border p-3 dark:border-slate-800">
                <p className="font-bold">Mini-Project 1: Rate-Limited URL Shortener</p>
                <p className="mt-1 text-slate-500">Skills: Node.js, PostgreSQL/MongoDB, Hashing, Unit Tests</p>
                <p className="mt-1">Milestones: 1) Short-code generator → 2) Redirect endpoint → 3) Per-IP rate limit</p>
              </div>
              <div className="rounded-lg border p-3 dark:border-slate-800">
                <p className="font-bold">Mini-Project 2: Expense CSV Analyzer</p>
                <p className="mt-1 text-slate-500">Skills: SQL / Python, Group-By Aggregation, Chart.js</p>
                <p className="mt-1">Milestones: 1) Parse CSV → 2) Category totals → 3) Monthly trend chart</p>
              </div>
            </div>
          </div>
        )}

        {tab === "explain" && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-semibold">&ldquo;Explain It Another Way&rdquo; (F59 — Analogies)</h2>
            <div className="rounded-lg border p-3 dark:border-slate-800">
              <p className="font-bold">Database Index (Library Analogy)</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                Without an index, finding a book requires checking every shelf one by one (full table scan). With an index, you check the sorted catalog first (B-Tree) and jump straight to the exact shelf.
              </p>
            </div>
            <div className="rounded-lg border p-3 dark:border-slate-800">
              <p className="font-bold">HttpOnly Cookie (Locked Coat-Check Ticket)</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                Your browser holds the ticket and hands it to the server automatically, while JavaScript scripts on the page cannot read or steal it.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

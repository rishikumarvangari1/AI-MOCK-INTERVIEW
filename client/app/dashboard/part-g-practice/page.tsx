"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

type PracticeTab = "deepdive" | "viva" | "gd" | "intro" | "mock" | "rounds" | "toolkit" | "cases" | "english" | "experience" | "daily";

export default function PartGPracticePage() {
  const [tab, setTab] = useState<PracticeTab>("deepdive");

  // F106 Project Deep-Dive
  const [resumeBullets, setResumeBullets] = useState("- Built a REST API with Node.js and PostgreSQL for order tracking.\n- Added Redis caching to reduce dashboard query latency.");
  const [deepQuestions, setDeepQuestions] = useState<Array<{ id: string; sourceLine: string; question: string }>>([]);

  // F107 Viva Pack
  const [vivaTitle, setVivaTitle] = useState("Smart Campus Attendance Portal");
  const [vivaStack, setVivaStack] = useState("Next.js, Express, MongoDB");
  const [vivaQs, setVivaQs] = useState<Array<{ section: string; question: string; outline: string }>>([]);

  // F108 Solo GD
  const [gdTopic, setGdTopic] = useState("AI tools in university education: helper or crutch?");
  const [gdTurnText, setGdTurnText] = useState("");
  const [gdLog, setGdLog] = useState<Array<{ speaker: string; text: string }>>([]);

  // F110 Tell Me About Yourself
  const [introName, setIntroName] = useState("Asha");
  const [introEdu, setIntroEdu] = useState("a final-year B.Tech CS student");
  const [introProject, setIntroProject] = useState("an interview prep platform");
  const [introSkills, setIntroSkills] = useState("TypeScript, SQL, Node.js");
  const [introGoal, setIntroGoal] = useState("backend engineering");
  const [introOut, setIntroOut] = useState<{ draft: string; wordCount: number; estimatedSeconds: number } | null>(null);

  // F112 Timed Solo Mock Test
  const [mockChoice, setMockChoice] = useState("");
  const [mockScore, setMockScore] = useState<string | null>(null);

  // F113 Generic Round Templates
  const [templates, setTemplates] = useState<Array<{ id: string; name: string; durationMin: number; mix: string; tips: string[] }>>([]);

  // F115 Non-clinical Box Breathing Timer
  const [breathPhase, setBreathPhase] = useState("Ready (4s Inhale • 4s Hold • 4s Exhale • 4s Hold)");
  const [breathing, setBreathing] = useState(false);

  // F109 Cases, F111 English Lab, F114 Experience Log, F116 Daily Question
  const [cases, setCases] = useState<Array<{ id: string; title: string; source: string; framework: string[]; sampleOutline: string }>>([]);
  const [engExercises, setEngExercises] = useState<Array<{ id: string; prompt: string; options: string[]; answerIndex: number; explanation: string }>>([]);
  const [engSelected, setEngSelected] = useState<Record<string, number>>({});
  const [expTitle, setExpTitle] = useState("");
  const [expNotes, setExpNotes] = useState("");
  const [expLogs, setExpLogs] = useState<Array<{ _id: string; title: string; body: string }>>([]);
  const [dailyQ, setDailyQ] = useState<{ domain: string; question: string; note: string } | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(async () => {
      try {
        const [rRes, cRes, eRes, xRes, dRes] = await Promise.all([
          apiRequest<{ templates: typeof templates }>("/api/part-g/round-templates"),
          apiRequest<{ cases: typeof cases }>("/api/part-g/cases"),
          apiRequest<{ exercises: typeof engExercises }>("/api/part-g/english-lab"),
          apiRequest<{ logs: typeof expLogs }>("/api/part-g/experience-log"),
          apiRequest<{ question: NonNullable<typeof dailyQ> }>("/api/part-g/daily-question"),
        ]);
        setTemplates(rRes.templates || []);
        setCases(cRes.cases || []);
        setEngExercises(eRes.exercises || []);
        setExpLogs(xRes.logs || []);
        setDailyQ(dRes.question || null);
      } catch {
        // ignore if unauthenticated
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!breathing) return;
    const phases = ["Inhale slowly (4s)", "Hold gently (4s)", "Exhale slowly (4s)", "Rest (4s)"];
    let idx = 0;
    const t = window.setInterval(() => {
      idx = (idx + 1) % phases.length;
      setBreathPhase(phases[idx]);
    }, 4000);
    return () => window.clearInterval(t);
  }, [breathing]);

  async function runDeepDive() {
    const res = await apiRequest<{ questions: typeof deepQuestions }>("/api/part-g/project-deep-dive", {
      method: "POST",
      body: JSON.stringify({ resumeText: resumeBullets }),
    });
    setDeepQuestions(res.questions || []);
  }

  async function runViva() {
    const res = await apiRequest<{ questions: typeof vivaQs }>("/api/part-g/viva-pack", {
      method: "POST",
      body: JSON.stringify({ title: vivaTitle, techStack: vivaStack }),
    });
    setVivaQs(res.questions || []);
  }

  async function submitGdTurn() {
    const res = await apiRequest<{ turns: typeof gdLog }>("/api/part-g/gd/turn", {
      method: "POST",
      body: JSON.stringify({ topic: gdTopic, userTurn: gdTurnText }),
    });
    setGdLog((prev) => [
      ...prev,
      ...(gdTurnText ? [{ speaker: "You", text: gdTurnText }] : []),
      ...(res.turns || []),
    ]);
    setGdTurnText("");
  }

  async function saveExperienceLog(e: React.FormEvent) {
    e.preventDefault();
    if (!expNotes.trim()) return;
    await apiRequest("/api/part-g/experience-log", {
      method: "POST",
      body: JSON.stringify({ companyOrRole: expTitle || "Interview Round", notes: expNotes }),
    });
    setExpTitle("");
    setExpNotes("");
    const xRes = await apiRequest<{ logs: typeof expLogs }>("/api/part-g/experience-log");
    setExpLogs(xRes.logs || []);
  }

  async function generateIntro() {
    const res = await apiRequest<{ draft: string; wordCount: number; estimatedSeconds: number }>(
      "/api/part-g/intro-builder",
      {
        method: "POST",
        body: JSON.stringify({ name: introName, education: introEdu, project: introProject, skills: introSkills, goal: introGoal }),
      }
    );
    setIntroOut(res);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Interview &amp; Communication Modes (Part G)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Project Deep-Dive (F106), Viva Defence (F107), Solo AI GD (F108), Tell Me About Yourself (F110), Timed Solo Mock (F112), Round Templates (F113), and Non-Clinical Calm Toolkit (F115).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "deepdive", label: "Project Deep-Dive (F106)" },
          { id: "viva", label: "Viva Defence (F107)" },
          { id: "gd", label: "Solo GD (F108)" },
          { id: "intro", label: "60-90s Intro (F110)" },
          { id: "mock", label: "Timed Mock (F112)" },
          { id: "rounds", label: "Round Templates (F113)" },
          { id: "toolkit", label: "Calm Toolkit (F115)" },
          { id: "cases", label: "Cases & Guesstimate (F109)" },
          { id: "english", label: "English Lab (F111)" },
          { id: "experience", label: "Experience Log (F114)" },
          { id: "daily", label: "Daily Question (F116)" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as PracticeTab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${tab === t.id ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {tab === "deepdive" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Project Deep-Dive Questions (Quoted from Your Resume)</h2>
            <textarea rows={4} value={resumeBullets} onChange={(e) => setResumeBullets(e.target.value)} className="w-full rounded-lg border p-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
            <button type="button" onClick={runDeepDive} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Generate Project Questions</button>
            <ul className="space-y-2">
              {deepQuestions.map((q) => (
                <li key={q.id} className="rounded-lg border p-3 text-xs dark:border-slate-800">
                  <p className="text-slate-500">Source line: &ldquo;{q.sourceLine}&rdquo;</p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">{q.question}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "viva" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">College Viva &amp; Project Defence Pack</h2>
            <div className="grid gap-2 md:grid-cols-2">
              <input value={vivaTitle} onChange={(e) => setVivaTitle(e.target.value)} placeholder="Project Title" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={vivaStack} onChange={(e) => setVivaStack(e.target.value)} placeholder="Tech Stack" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
            </div>
            <button type="button" onClick={runViva} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Build Viva Cheat Sheet</button>
            <ul className="space-y-2">
              {vivaQs.map((q) => (
                <li key={q.section} className="rounded-lg border p-3 text-xs dark:border-slate-800">
                  <p className="font-semibold">{q.section}: {q.question}</p>
                  <p className="mt-1 text-slate-500">Outline: {q.outline}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "gd" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Solo Group Discussion (AI-Simulated Participants)</h2>
            <input value={gdTopic} onChange={(e) => setGdTopic(e.target.value)} className="w-full rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
            <div className="flex gap-2">
              <input value={gdTurnText} onChange={(e) => setGdTurnText(e.target.value)} placeholder="Type your GD point..." className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button type="button" onClick={submitGdTurn} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Speak / Next Turns</button>
            </div>
            <div className="space-y-2">
              {gdLog.map((t, idx) => (
                <div key={idx} className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
                  <p className="font-semibold text-blue-600 dark:text-blue-400">{t.speaker}</p>
                  <p className="mt-0.5">{t.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "intro" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">&ldquo;Tell Me About Yourself&rdquo; Builder (60–90s)</h2>
            <div className="grid gap-2 md:grid-cols-2">
              <input value={introName} onChange={(e) => setIntroName(e.target.value)} placeholder="Name" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={introEdu} onChange={(e) => setIntroEdu(e.target.value)} placeholder="Education" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={introProject} onChange={(e) => setIntroProject(e.target.value)} placeholder="Strongest project" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={introSkills} onChange={(e) => setIntroSkills(e.target.value)} placeholder="Core skills" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <input value={introGoal} onChange={(e) => setIntroGoal(e.target.value)} placeholder="Goal" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 md:col-span-2" />
            </div>
            <button type="button" onClick={generateIntro} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white">Build Draft</button>
            {introOut && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
                <p>{introOut.draft}</p>
                <p className="mt-2 font-semibold text-slate-500">
                  {introOut.wordCount} words • ~{introOut.estimatedSeconds}s at 130 WPM
                </p>
              </div>
            )}
          </div>
        )}

        {tab === "mock" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Timed Mock Test (Solo, Private — No Ranks)</h2>
            <p className="text-xs font-medium">Sample Question: Which HTTP status code indicates a resource was successfully created?</p>
            <div className="flex flex-wrap gap-2">
              {["200 OK", "201 Created", "401 Unauthorized", "404 Not Found"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setMockChoice(opt);
                    setMockScore(opt === "201 Created" ? "1 / 1 (Correct!)" : "0 / 1 (201 Created is returned after POST resource creation.)");
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${mockChoice === opt ? "border-blue-600 bg-blue-50 text-blue-700" : ""}`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {mockScore && <p className="text-xs font-semibold text-emerald-600">{mockScore}</p>}
          </div>
        )}

        {tab === "rounds" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Generic Interview Round Templates (Not Company-Specific)</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {templates.map((t) => (
                <div key={t.id} className="rounded-lg border p-3 text-xs dark:border-slate-800">
                  <p className="font-semibold">{t.name} ({t.durationMin} min)</p>
                  <p className="text-slate-500">{t.mix}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "toolkit" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Non-Clinical Calm &amp; Confidence Toolkit</h2>
            <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Note: This is a general preparation exercise, not medical advice. Stop if you feel dizzy. If anxiety is affecting daily life, consider speaking to a qualified professional.
            </p>
            <p className="rounded-lg bg-blue-50 p-4 text-center text-sm font-bold text-blue-800 dark:bg-blue-950/50 dark:text-blue-200">
              {breathPhase}
            </p>
            <button
              type="button"
              onClick={() => setBreathing((b) => !b)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              {breathing ? "Pause Box Breathing" : "Start Box Breathing"}
            </button>
          </div>
        )}

        {tab === "cases" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Case Study &amp; Guesstimate Practice (F109)</h2>
            {cases.map((c) => (
              <div key={c.id} className="rounded-lg border p-3 text-xs dark:border-slate-800">
                <p className="font-bold">{c.title}</p>
                <p className="text-[11px] text-slate-500">Source: {c.source}</p>
                <p className="mt-1"><strong>Framework:</strong> {c.framework.join(" → ")}</p>
                <p className="mt-1 text-emerald-700 dark:text-emerald-300"><strong>Outline:</strong> {c.sampleOutline}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "english" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Communication &amp; English Lab (F111)</h2>
            {engExercises.map((ex) => (
              <div key={ex.id} className="space-y-2 rounded-lg border p-3 text-xs dark:border-slate-800">
                <p className="font-semibold">{ex.prompt}</p>
                <div className="flex flex-col gap-1.5">
                  {ex.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setEngSelected((prev) => ({ ...prev, [ex.id]: idx }))}
                      className={`rounded border px-3 py-1.5 text-left ${engSelected[ex.id] === idx ? "border-blue-600 bg-blue-50 dark:bg-blue-950/50" : ""}`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {engSelected[ex.id] !== undefined && (
                  <p className={engSelected[ex.id] === ex.answerIndex ? "font-semibold text-emerald-600" : "font-semibold text-amber-600"}>
                    {engSelected[ex.id] === ex.answerIndex ? "Correct! " : "Try again — "}
                    {ex.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "experience" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Private Interview Experience Log (F114)</h2>
            <form onSubmit={saveExperienceLog} className="space-y-2">
              <input value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Role & Round (e.g. Backend Technical Round)" className="w-full rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <textarea rows={3} value={expNotes} onChange={(e) => setExpNotes(e.target.value)} placeholder="Questions remembered & what you would improve..." className="w-full rounded-lg border p-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
              <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">Save Private Entry</button>
            </form>
            <ul className="space-y-2 text-xs">
              {expLogs.map((l) => (
                <li key={l._id} className="rounded bg-slate-50 p-2.5 dark:bg-slate-950">
                  <strong>{l.title}:</strong> {l.body}
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "daily" && (
          <div className="space-y-3">
            <h2 className="text-base font-semibold">Daily Personal Question (F116 — Zero Streak Pressure)</h2>
            {dailyQ ? (
              <div className="rounded-lg border p-4 text-xs dark:border-slate-800">
                <span className="rounded bg-blue-100 px-2 py-0.5 font-semibold text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">{dailyQ.domain}</span>
                <p className="mt-2 text-sm font-semibold">{dailyQ.question}</p>
                <p className="mt-2 text-slate-500">{dailyQ.note}</p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Sign in to load today&apos;s optional question.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

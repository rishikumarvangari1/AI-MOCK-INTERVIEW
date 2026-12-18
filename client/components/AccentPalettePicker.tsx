"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

const PALETTES = [
  { id: "indigo", label: "Indigo (Default)", hex: "#4F46E5" },
  { id: "blue", label: "Cobalt Blue", hex: "#2563EB" },
  { id: "emerald", label: "Emerald", hex: "#047857" },
  { id: "teal", label: "Deep Teal", hex: "#0F766E" },
  { id: "amber", label: "Warm Amber", hex: "#B45309" },
  { id: "rose", label: "Crimson Rose", hex: "#BE123C" },
];

export default function AccentPalettePicker() {
  const [accent, setAccent] = useState("indigo");
  const [aiTheme, setAiTheme] = useState<"neural" | "classic">("neural");

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem("accent_palette") || "indigo";
      const savedAi = (window.localStorage.getItem("ai_theme_style") as "neural" | "classic") || "neural";
      setAccent(saved);
      setAiTheme(savedAi);
      document.documentElement.setAttribute("data-accent", saved);
      document.documentElement.setAttribute("data-ai-theme", savedAi);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
  }, [accent]);

  useEffect(() => {
    document.documentElement.setAttribute("data-ai-theme", aiTheme);
  }, [aiTheme]);

  function choose(id: string) {
    setAccent(id);
    window.localStorage.setItem("accent_palette", id);
  }

  function chooseAiTheme(mode: "neural" | "classic") {
    setAiTheme(mode);
    window.localStorage.setItem("ai_theme_style", mode);
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-sm font-bold text-gray-900 dark:text-white">
        Accent Colour
      </h2>
      <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
        Choose your preferred accent palette for buttons and highlights.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => choose(p.id)}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              accent === p.id
                ? "border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
                : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-300"
            }`}
          >
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: p.hex }}
            />
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-5 border-t border-gray-200 pt-4 dark:border-slate-800">
        <p className="text-xs font-bold text-gray-900 dark:text-white">
          AI Visual Style
        </p>
        <div className="mt-2 flex gap-2.5">
          <button
            type="button"
            onClick={() => chooseAiTheme("neural")}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              aiTheme === "neural"
                ? "border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200"
                : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-300"
            }`}
          >
            <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
            AI Neural Glow
          </button>
          <button
            type="button"
            onClick={() => chooseAiTheme("classic")}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              aiTheme === "classic"
                ? "border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200"
                : "border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-300"
            }`}
          >
            Classic Clean
          </button>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Map,
  Mic,
  Puzzle,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/Authcontent";
import { DOMAINS } from "@/lib/domains";
import { BrandLogo } from "@/components/BrandLogo";
import { DomainLogo } from "@/components/DomainLogo";

const FEATURES: Array<{
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
}> = [
  {
    icon: Mic,
    title: "AI Mock Interviews",
    description:
      "Practice timed technical and behavioral interviews across 50+ career tracks with instant AI feedback.",
    href: "/dashboard/interview",
  },
  {
    icon: FileText,
    title: "Resume Analyzer",
    description:
      "Upload PDF, DOCX, or TXT resumes for ATS scoring, keyword gap checks, and impact bullet rewrites.",
    href: "/dashboard/resume",
  },
  {
    icon: Target,
    title: "Domain Matching",
    description:
      "See which engineering roles best match your current skills and experience.",
    href: "/dashboard/resume",
  },
  {
    icon: Puzzle,
    title: "Skill Gap Analysis",
    description:
      "Spot strong areas and missing topics based on your resume and interview results.",
    href: "/dashboard/skills",
  },
  {
    icon: CheckCircle2,
    title: "Detailed Answer Scoring",
    description:
      "Every response is graded on relevance, technical accuracy, clarity, and practical depth.",
    href: "/dashboard/interview",
  },
  {
    icon: Map,
    title: "Learning Roadmaps",
    description:
      "Follow structured 7 to 90-day study plans with daily exercises and project ideas.",
    href: "/dashboard/roadmap",
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    description:
      "Track interview scores, topic mastery, and resume improvements over time.",
    href: "/dashboard/analytics",
  },
  {
    icon: Bot,
    title: "AI Study Assistant",
    description:
      "Get instant explanations on technical topics, interview feedback, or platform tools anytime.",
    href: "/dashboard",
  },
];

const STEPS = [
  { step: "01", title: "Upload Your Resume", desc: "Scan your PDF, DOCX, or TXT resume to extract skills and ATS feedback." },
  { step: "02", title: "Pick a Career Domain", desc: "Choose from 50+ technical domains or enter a custom role." },
  { step: "03", title: "Take a Mock Interview", desc: "Answer tailored questions by typing or using voice dictation." },
  { step: "04", title: "Review & Improve", desc: "Inspect scores, model answers, skill gaps, and your study roadmap." },
];

const FAQS = [
  {
    q: "How are mock interviews scored?",
    a: "Each answer is evaluated on relevance, technical accuracy, completeness, clarity, and practical examples—giving you an overall percentage and question-by-question feedback.",
  },
  {
    q: "When can I see the reference answers?",
    a: "Model answers, explanations, and scores unlock immediately after you submit your session and are saved in your Interview History.",
  },
  {
    q: "What resume formats are supported?",
    a: "Text-based PDF, DOCX, and TXT files up to 5 MB.",
  },
];

export default function HomePage() {
  const { isLoggedIn } = useAuth();
  const interviewHref = isLoggedIn ? "/dashboard/interview" : "/dashboard";
  const resumeHref = isLoggedIn ? "/dashboard/resume" : "/dashboard";

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-cyan-50 px-6 py-20 text-gray-900 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-900 dark:text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-100/70 px-4 py-1.5 text-xs font-semibold text-indigo-800 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
              <Sparkles size={14} strokeWidth={2} aria-hidden="true" />
              AI-Powered Career Intelligence &amp; Interview Platform
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-white sm:text-5xl">
              Master Technical Interviews &amp; Career Readiness with AI
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 dark:text-slate-300">
              Preview the interactive career dashboard right away—no sign-up
              required to look around. Explore 50+ interview tracks, ATS resume
              intelligence, and skill roadmaps, then sign in only when you are
              ready to practice or save progress.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-7 py-3.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
              >
                <LayoutDashboard size={15} strokeWidth={2} aria-hidden="true" />
                {isLoggedIn ? "Open My Dashboard" : "See the Dashboard"}
                <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
              </Link>

              <Link
                href={interviewHref}
                className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white/80 px-6 py-3.5 text-xs font-bold text-gray-800 backdrop-blur-sm transition hover:bg-white dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                <Mic size={14} strokeWidth={2} aria-hidden="true" />
                Start Mock Interview
              </Link>

              <a
                href="#domains"
                className="rounded-full border border-gray-300 bg-white/80 px-6 py-3.5 text-xs font-bold text-gray-800 backdrop-blur-sm transition hover:bg-white dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                Explore Domains ({DOMAINS.length})
              </a>

              <Link
                href={resumeHref}
                className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white/80 px-6 py-3.5 text-xs font-bold text-gray-800 backdrop-blur-sm transition hover:bg-white dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                <FileText size={14} strokeWidth={2} aria-hidden="true" />
                Analyze My Resume
              </Link>
            </div>

            {/* Genuine Platform Capabilities (no fabricated user metrics) */}
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-gray-200 pt-8 dark:border-white/10 sm:grid-cols-4">
              <a
                href="#domains"
                className="rounded-xl p-2 transition hover:bg-white/5"
              >
                <p className="text-2xl font-extrabold text-gray-900 dark:text-white">
                  {DOMAINS.length}
                </p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-slate-400">
                  Career Domains →
                </p>
              </a>
              <Link
                href={interviewHref}
                className="rounded-xl p-2 transition hover:bg-white/5"
              >
                <p className="text-2xl font-extrabold text-cyan-700 dark:text-cyan-300">10 Qs</p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-slate-400">
                  Live Rubric Loop →
                </p>
              </Link>
              <Link
                href="/dashboard"
                className="rounded-xl p-2 transition hover:bg-white/5"
              >
                <p className="text-2xl font-extrabold text-purple-700 dark:text-purple-300">70%</p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-slate-400">
                  Readiness Benchmark →
                </p>
              </Link>
              <Link
                href={isLoggedIn ? "/dashboard/roadmap" : "/dashboard"}
                className="rounded-xl p-2 transition hover:bg-white/5"
              >
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  7–90d
                </p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-slate-400">
                  Adaptive Roadmaps →
                </p>
              </Link>
            </div>
          </div>

          {/* Interactive Dashboard Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-slate-900/75 dark:shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-200 pb-4 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size="sm" />
                  <div>
                    <p className="text-xs font-bold text-gray-900 dark:text-white">
                      Career Intelligence Dashboard
                    </p>
                    <p className="text-[11px] text-gray-600 dark:text-slate-400">
                      Preview inside · Sign in only when acting
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                  Live Preview
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-3 dark:border-white/10 dark:bg-slate-800/70">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                    Domains
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
                    {DOMAINS.length}+
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-3 dark:border-white/10 dark:bg-slate-800/70">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                    Semantic Weight
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-cyan-700 dark:text-cyan-300">
                    50%
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-3 dark:border-white/10 dark:bg-slate-800/70">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                    Charts
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-purple-700 dark:text-purple-300">
                    5+ Views
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <Link
                  href="/dashboard"
                  className="block rounded-xl border border-gray-200 bg-white/80 p-3.5 transition hover:border-indigo-400 hover:bg-white dark:border-white/10 dark:bg-slate-900/60 dark:hover:border-indigo-400/50 dark:hover:bg-slate-900/80"
                >
                  <p className="font-bold text-indigo-700 dark:text-indigo-300">
                    1. Resume Intelligence &amp; ATS Scoring →
                  </p>
                  <p className="mt-1 text-gray-600 dark:text-slate-300">
                    Extracts skills, computes ATS estimate &amp; matches top career
                    domains with missing-skill insights.
                  </p>
                </Link>

                <Link
                  href="/dashboard"
                  className="block rounded-xl border border-gray-200 bg-white/80 p-3.5 transition hover:border-cyan-400 hover:bg-white dark:border-white/10 dark:bg-slate-900/60 dark:hover:border-cyan-400/50 dark:hover:bg-slate-900/80"
                >
                  <p className="font-bold text-cyan-700 dark:text-cyan-300">
                    2. 10-Question Live Interview + Reference Answers →
                  </p>
                  <p className="mt-1 text-gray-600 dark:text-slate-300">
                    Grades every answer on semantic meaning + technical accuracy and
                    unlocks interactive analytics after submission.
                  </p>
                </Link>

                <Link
                  href="/dashboard"
                  className="block rounded-xl border border-gray-200 bg-white/80 p-3.5 transition hover:border-purple-400 hover:bg-white dark:border-white/10 dark:bg-slate-900/60 dark:hover:border-purple-400/50 dark:hover:bg-slate-900/80"
                >
                  <p className="font-bold text-purple-700 dark:text-purple-300">
                    3. Skill Gaps, Roadmap &amp; AI Assistant →
                  </p>
                  <p className="mt-1 text-gray-600 dark:text-slate-300">
                    Turns real assessment weaknesses into tracked study plans
                    with 24/7 context-aware assistant help.
                  </p>
                </Link>
              </div>

              <div className="mt-4 pt-2">
                <Link
                  href="/dashboard"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-gray-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                >
                  <LayoutDashboard size={14} strokeWidth={2} aria-hidden="true" />
                  Want to see the full Dashboard? Preview Now
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Complete Career Suite
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Everything you need from resume scan to interview readiness
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.title}
                href={isLoggedIn ? feat.href : "/dashboard"}
                className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                    <Icon size={20} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-gray-900 group-hover:text-indigo-700">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    {feat.description}
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-indigo-600">
                  Explore →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7-STEP HOW IT WORKS */}
      <section className="border-y border-gray-200 bg-white px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-600">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
            Four simple steps to interview readiness
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
              >
                <span className="text-xs font-extrabold text-indigo-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-sm font-bold text-gray-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-gray-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SUPPORTED DOMAINS */}
      <section id="domains" className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-purple-600">
              {DOMAINS.length} Supported Career Tracks
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
              Choose your target domain and start practicing
            </h2>
          </div>
          <Link
            href={interviewHref}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            Start custom domain interview →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {DOMAINS.map((domain) => (
            <Link
              key={domain.id}
              href={
                isLoggedIn
                  ? `/dashboard/interview?domain=${domain.id}`
                  : "/dashboard"
              }
              className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-xs font-semibold text-gray-800 shadow-xs transition hover:border-indigo-400 hover:text-indigo-700"
            >
              <DomainLogo domainId={domain.id} size="sm" />
              <span className="truncate">{domain.title}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-gray-200 bg-white px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Frequently Asked Questions
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
            Common questions
          </h2>

          <div className="mt-6 space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
              >
                <summary className="cursor-pointer text-sm font-bold text-gray-900">
                  {faq.q}
                </summary>
                <p className="mt-2.5 text-xs leading-6 text-gray-600">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

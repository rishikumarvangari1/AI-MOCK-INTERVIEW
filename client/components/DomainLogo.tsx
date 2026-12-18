import React from "react";
import {
  BarChart3,
  Blocks,
  Bot,
  Brain,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  Eye,
  FileText,
  FlaskConical,
  Gamepad2,
  Gauge,
  Globe,
  Headphones,
  Layers,
  Layout,
  Monitor,
  Network,
  Palette,
  Rocket,
  Server,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Workflow,
} from "lucide-react";

type DomainLogoProps = {
  domainId?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

type DomainStyle = {
  bg: string;
  fg: string;
  badge?: string;
  render: (iconSize: number) => React.ReactNode;
};

function MonogramSvg({
  text,
  size,
  sub,
}: {
  text: string;
  size: number;
  sub?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <text
        x="12"
        y={sub ? "13.5" : "16"}
        textAnchor="middle"
        fill="currentColor"
        fontWeight="800"
        fontSize={text.length >= 3 ? "8.5" : text.length === 2 ? "11" : "13"}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        letterSpacing="-0.5"
      >
        {text}
      </text>
      {sub && (
        <text
          x="12"
          y="20.5"
          textAnchor="middle"
          fill="currentColor"
          opacity="0.75"
          fontWeight="700"
          fontSize="5.5"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          {sub}
        </text>
      )}
    </svg>
  );
}

const DOMAIN_LOGOS: Record<string, DomainStyle> = {
  python: {
    bg: "bg-sky-500/12 ring-sky-500/25 dark:bg-sky-400/15 dark:ring-sky-400/30",
    fg: "text-sky-600 dark:text-sky-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M11.9 3C8.8 3 9 4.35 9 4.35V6.5h4.5v.8H6.8S4 7 4 10.6c0 3.6 2.4 3.5 2.4 3.5H8v-1.8s-.1-2.4 2.4-2.4h4.1s2.3 0 2.3-2.2V4.7S17.1 3 11.9 3zm-1.4 1.3a.8.8 0 110 1.6.8.8 0 010-1.6z"
          fill="#3776AB"
        />
        <path
          d="M12.1 21c3.1 0 2.9-1.35 2.9-1.35V17.5h-4.5v-.8h6.7s2.8.3 2.8-3.3c0-3.6-2.4-3.5-2.4-3.5H16v1.8s.1 2.4-2.4 2.4H9.5s-2.3 0-2.3 2.2v3S6.9 21 12.1 21zm1.4-1.3a.8.8 0 110-1.6.8.8 0 010 1.6z"
          fill="#EAB308"
        />
      </svg>
    ),
  },
  java: {
    bg: "bg-orange-500/12 ring-orange-500/25 dark:bg-orange-400/15 dark:ring-orange-400/30",
    fg: "text-orange-600 dark:text-orange-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 12h9.5a3 3 0 010 6H6v-6z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 13.5h1.8a1.7 1.7 0 010 3.4h-1.8M5 20.5h12"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M9.5 8.5c0-1.2 1.5-1.5 1.5-2.8 0-.8-.5-1.4-1-1.7M13 8.5c0-1 .9-1.3.9-2.3"
          stroke="#EA580C"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  javascript: {
    bg: "bg-amber-400/20 ring-amber-500/30 dark:bg-amber-400/15 dark:ring-amber-400/30",
    fg: "text-amber-600 dark:text-amber-300",
    render: (s) => <MonogramSvg text="JS" size={s} />,
  },
  typescript: {
    bg: "bg-blue-600/12 ring-blue-600/25 dark:bg-blue-400/15 dark:ring-blue-400/30",
    fg: "text-blue-600 dark:text-blue-300",
    render: (s) => <MonogramSvg text="TS" size={s} />,
  },
  nextjs: {
    bg: "bg-slate-900/10 ring-slate-900/20 dark:bg-white/10 dark:ring-white/25",
    fg: "text-slate-900 dark:text-white",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M9 16V8.5l7.8 9.7M15.2 8.5v4.8"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  nodejs: {
    bg: "bg-emerald-500/12 ring-emerald-500/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30",
    fg: "text-emerald-600 dark:text-emerald-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.8L20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <text
          x="12"
          y="14.5"
          textAnchor="middle"
          fill="currentColor"
          fontSize="7"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          JS
        </text>
      </svg>
    ),
  },
  golang: {
    bg: "bg-cyan-500/12 ring-cyan-500/25 dark:bg-cyan-400/15 dark:ring-cyan-400/30",
    fg: "text-cyan-600 dark:text-cyan-300",
    render: (s) => <MonogramSvg text="GO" size={s} />,
  },
  rust: {
    bg: "bg-orange-700/12 ring-orange-700/25 dark:bg-orange-500/15 dark:ring-orange-400/30",
    fg: "text-orange-700 dark:text-orange-300",
    render: (s) => <MonogramSvg text="RS" size={s} sub="RUST" />,
  },
  cpp: {
    bg: "bg-indigo-600/12 ring-indigo-600/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30",
    fg: "text-indigo-600 dark:text-indigo-300",
    render: (s) => <MonogramSvg text="C++" size={s} />,
  },
  "csharp-dotnet": {
    bg: "bg-violet-600/12 ring-violet-600/25 dark:bg-violet-400/15 dark:ring-violet-400/30",
    fg: "text-violet-600 dark:text-violet-300",
    render: (s) => <MonogramSvg text="C#" size={s} sub=".NET" />,
  },
  kotlin: {
    bg: "bg-purple-600/12 ring-purple-600/25 dark:bg-purple-400/15 dark:ring-purple-400/30",
    fg: "text-purple-600 dark:text-purple-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.5 4.5h15L12 12l7.5 7.5h-15V4.5z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  "swift-ios": {
    bg: "bg-orange-500/12 ring-orange-500/25 dark:bg-orange-400/15 dark:ring-orange-400/30",
    fg: "text-orange-600 dark:text-orange-300",
    render: (s) => <Smartphone size={s} strokeWidth={2} />,
  },
  flutter: {
    bg: "bg-sky-500/12 ring-sky-500/25 dark:bg-sky-400/15 dark:ring-sky-400/30",
    fg: "text-sky-600 dark:text-sky-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M14.5 3.5L5 13l3 3 12.5-12.5h-6zM14.5 11.5l-4 4 4 5h6l-4.2-4.8 4.2-4.2h-6z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  "php-laravel": {
    bg: "bg-indigo-500/12 ring-indigo-500/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30",
    fg: "text-indigo-600 dark:text-indigo-300",
    render: (s) => <MonogramSvg text="PHP" size={s} />,
  },
  "ruby-rails": {
    bg: "bg-rose-600/12 ring-rose-600/25 dark:bg-rose-400/15 dark:ring-rose-400/30",
    fg: "text-rose-600 dark:text-rose-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6.5 5h11l3 4.5L12 20 3.5 9.5 6.5 5z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M3.5 9.5h17" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  android: {
    bg: "bg-emerald-500/12 ring-emerald-500/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30",
    fg: "text-emerald-600 dark:text-emerald-300",
    render: (s) => <Smartphone size={s} strokeWidth={2} />,
  },
  sql: {
    bg: "bg-blue-500/12 ring-blue-500/25 dark:bg-blue-400/15 dark:ring-blue-400/30",
    fg: "text-blue-600 dark:text-blue-300",
    render: (s) => <Database size={s} strokeWidth={2} />,
  },
  "sql-database": {
    bg: "bg-sky-600/12 ring-sky-600/25 dark:bg-sky-400/15 dark:ring-sky-400/30",
    fg: "text-sky-700 dark:text-sky-300",
    render: (s) => <Database size={s} strokeWidth={2} />,
  },
  "mongodb-nosql": {
    bg: "bg-green-600/12 ring-green-600/25 dark:bg-green-400/15 dark:ring-green-400/30",
    fg: "text-green-600 dark:text-green-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.2c2.8 3.2 4.5 6.3 4.5 9.6 0 3.1-1.9 5.5-4.5 7.2-2.6-1.7-4.5-4.1-4.5-7.2 0-3.3 1.7-6.4 4.5-9.6z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M12 10v11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  "kubernetes-docker": {
    bg: "bg-blue-600/12 ring-blue-600/25 dark:bg-blue-400/15 dark:ring-blue-400/30",
    fg: "text-blue-600 dark:text-blue-300",
    render: (s) => <Layers size={s} strokeWidth={2} />,
  },
  "aws-cloud": {
    bg: "bg-amber-500/12 ring-amber-500/25 dark:bg-amber-400/15 dark:ring-amber-400/30",
    fg: "text-amber-600 dark:text-amber-300",
    render: (s) => <Cloud size={s} strokeWidth={2} />,
  },
  "graphql-api": {
    bg: "bg-pink-600/12 ring-pink-600/25 dark:bg-pink-400/15 dark:ring-pink-400/30",
    fg: "text-pink-600 dark:text-pink-300",
    render: (s) => (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <polygon
          points="12,3.5 19.4,7.8 19.4,16.2 12,20.5 4.6,16.2 4.6,7.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <polygon
          points="12,4 19,16 5,16"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  fullstack: {
    bg: "bg-indigo-500/12 ring-indigo-500/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30",
    fg: "text-indigo-600 dark:text-indigo-300",
    render: (s) => <Globe size={s} strokeWidth={2} />,
  },
  frontend: {
    bg: "bg-fuchsia-500/12 ring-fuchsia-500/25 dark:bg-fuchsia-400/15 dark:ring-fuchsia-400/30",
    fg: "text-fuchsia-600 dark:text-fuchsia-300",
    render: (s) => <Layout size={s} strokeWidth={2} />,
  },
  backend: {
    bg: "bg-slate-600/12 ring-slate-600/25 dark:bg-slate-400/15 dark:ring-slate-400/30",
    fg: "text-slate-700 dark:text-slate-300",
    render: (s) => <Server size={s} strokeWidth={2} />,
  },
  "data-analyst": {
    bg: "bg-teal-500/12 ring-teal-500/25 dark:bg-teal-400/15 dark:ring-teal-400/30",
    fg: "text-teal-600 dark:text-teal-300",
    render: (s) => <BarChart3 size={s} strokeWidth={2} />,
  },
  "data-scientist": {
    bg: "bg-cyan-600/12 ring-cyan-600/25 dark:bg-cyan-400/15 dark:ring-cyan-400/30",
    fg: "text-cyan-600 dark:text-cyan-300",
    render: (s) => <FlaskConical size={s} strokeWidth={2} />,
  },
  "ml-engineer": {
    bg: "bg-purple-500/12 ring-purple-500/25 dark:bg-purple-400/15 dark:ring-purple-400/30",
    fg: "text-purple-600 dark:text-purple-300",
    render: (s) => <Brain size={s} strokeWidth={2} />,
  },
  "ai-engineer": {
    bg: "bg-violet-500/12 ring-violet-500/25 dark:bg-violet-400/15 dark:ring-violet-400/30",
    fg: "text-violet-600 dark:text-violet-300",
    render: (s) => <Bot size={s} strokeWidth={2} />,
  },
  devops: {
    bg: "bg-blue-500/12 ring-blue-500/25 dark:bg-blue-400/15 dark:ring-blue-400/30",
    fg: "text-blue-600 dark:text-blue-300",
    render: (s) => <Rocket size={s} strokeWidth={2} />,
  },
  cloud: {
    bg: "bg-sky-500/12 ring-sky-500/25 dark:bg-sky-400/15 dark:ring-sky-400/30",
    fg: "text-sky-600 dark:text-sky-300",
    render: (s) => <Cloud size={s} strokeWidth={2} />,
  },
  "software-engineer": {
    bg: "bg-indigo-600/12 ring-indigo-600/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30",
    fg: "text-indigo-600 dark:text-indigo-300",
    render: (s) => <Code2 size={s} strokeWidth={2} />,
  },
  dba: {
    bg: "bg-emerald-600/12 ring-emerald-600/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30",
    fg: "text-emerald-700 dark:text-emerald-300",
    render: (s) => <Database size={s} strokeWidth={2} />,
  },
  cybersecurity: {
    bg: "bg-rose-600/12 ring-rose-600/25 dark:bg-rose-400/15 dark:ring-rose-400/30",
    fg: "text-rose-600 dark:text-rose-300",
    render: (s) => <ShieldCheck size={s} strokeWidth={2} />,
  },
  "web-developer": {
    bg: "bg-cyan-500/12 ring-cyan-500/25 dark:bg-cyan-400/15 dark:ring-cyan-400/30",
    fg: "text-cyan-600 dark:text-cyan-300",
    render: (s) => <Globe size={s} strokeWidth={2} />,
  },
  "qa-engineer": {
    bg: "bg-emerald-500/12 ring-emerald-500/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30",
    fg: "text-emerald-600 dark:text-emerald-300",
    render: (s) => <CheckCircle2 size={s} strokeWidth={2} />,
  },
  "computer-operator": {
    bg: "bg-slate-500/12 ring-slate-500/25 dark:bg-slate-400/15 dark:ring-slate-400/30",
    fg: "text-slate-600 dark:text-slate-300",
    render: (s) => <Monitor size={s} strokeWidth={2} />,
  },
  "technical-support": {
    bg: "bg-teal-500/12 ring-teal-500/25 dark:bg-teal-400/15 dark:ring-teal-400/30",
    fg: "text-teal-600 dark:text-teal-300",
    render: (s) => <Headphones size={s} strokeWidth={2} />,
  },
  "system-design-arch": {
    bg: "bg-indigo-500/12 ring-indigo-500/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30",
    fg: "text-indigo-600 dark:text-indigo-300",
    render: (s) => <Network size={s} strokeWidth={2} />,
  },
  "llm-genai": {
    bg: "bg-purple-600/12 ring-purple-600/25 dark:bg-purple-400/15 dark:ring-purple-400/30",
    fg: "text-purple-600 dark:text-purple-300",
    render: (s) => <Sparkles size={s} strokeWidth={2} />,
  },
  "nlp-engineer": {
    bg: "bg-blue-500/12 ring-blue-500/25 dark:bg-blue-400/15 dark:ring-blue-400/30",
    fg: "text-blue-600 dark:text-blue-300",
    render: (s) => <FileText size={s} strokeWidth={2} />,
  },
  "computer-vision": {
    bg: "bg-cyan-500/12 ring-cyan-500/25 dark:bg-cyan-400/15 dark:ring-cyan-400/30",
    fg: "text-cyan-600 dark:text-cyan-300",
    render: (s) => <Eye size={s} strokeWidth={2} />,
  },
  "data-engineering": {
    bg: "bg-amber-500/12 ring-amber-500/25 dark:bg-amber-400/15 dark:ring-amber-400/30",
    fg: "text-amber-600 dark:text-amber-300",
    render: (s) => <Workflow size={s} strokeWidth={2} />,
  },
  "blockchain-web3": {
    bg: "bg-violet-500/12 ring-violet-500/25 dark:bg-violet-400/15 dark:ring-violet-400/30",
    fg: "text-violet-600 dark:text-violet-300",
    render: (s) => <Blocks size={s} strokeWidth={2} />,
  },
  "embedded-iot": {
    bg: "bg-emerald-600/12 ring-emerald-600/25 dark:bg-emerald-400/15 dark:ring-emerald-400/30",
    fg: "text-emerald-600 dark:text-emerald-300",
    render: (s) => <Cpu size={s} strokeWidth={2} />,
  },
  "game-dev": {
    bg: "bg-rose-500/12 ring-rose-500/25 dark:bg-rose-400/15 dark:ring-rose-400/30",
    fg: "text-rose-600 dark:text-rose-300",
    render: (s) => <Gamepad2 size={s} strokeWidth={2} />,
  },
  "sre-reliability": {
    bg: "bg-blue-600/12 ring-blue-600/25 dark:bg-blue-400/15 dark:ring-blue-400/30",
    fg: "text-blue-600 dark:text-blue-300",
    render: (s) => <Gauge size={s} strokeWidth={2} />,
  },
  "security-appsec": {
    bg: "bg-red-600/12 ring-red-600/25 dark:bg-red-400/15 dark:ring-red-400/30",
    fg: "text-red-600 dark:text-red-300",
    render: (s) => <Shield size={s} strokeWidth={2} />,
  },
  "product-manager": {
    bg: "bg-indigo-500/12 ring-indigo-500/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30",
    fg: "text-indigo-600 dark:text-indigo-300",
    render: (s) => <Target size={s} strokeWidth={2} />,
  },
  "ui-ux-design": {
    bg: "bg-pink-500/12 ring-pink-500/25 dark:bg-pink-400/15 dark:ring-pink-400/30",
    fg: "text-pink-600 dark:text-pink-300",
    render: (s) => <Palette size={s} strokeWidth={2} />,
  },
};

export function DomainLogo({
  domainId,
  size = "md",
  className = "",
}: DomainLogoProps) {
  const key = (domainId || "").toLowerCase();
  const entry = DOMAIN_LOGOS[key];

  const boxSize =
    size === "xs"
      ? "h-6 w-6 rounded-md"
      : size === "sm"
        ? "h-8 w-8 rounded-lg"
        : size === "lg"
          ? "h-12 w-12 rounded-2xl"
          : "h-10 w-10 rounded-xl";

  const iconSize =
    size === "xs" ? 13 : size === "sm" ? 16 : size === "lg" ? 24 : 20;

  const bg =
    entry?.bg ||
    "bg-indigo-500/12 ring-indigo-500/25 dark:bg-indigo-400/15 dark:ring-indigo-400/30";
  const fg = entry?.fg || "text-indigo-600 dark:text-indigo-300";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ring-1 ${boxSize} ${bg} ${fg} ${className}`}
    >
      {entry ? entry.render(iconSize) : <Sparkles size={iconSize} strokeWidth={2} />}
    </span>
  );
}

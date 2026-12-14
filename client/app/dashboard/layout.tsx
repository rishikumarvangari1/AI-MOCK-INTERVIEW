"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/Authcontent";
import CommandPalette from "@/components/CommandPalette";

type SidebarItem = {
  label: string;
  href: string;
  icon: string;
};

const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "⚡" },
  { label: "Personalise & Check", href: "/dashboard/onboarding", icon: "🧭" },
  { label: "Global Search", href: "/dashboard/search", icon: "🔍" },
  { label: "Resume Analyzer", href: "/dashboard/resume", icon: "📄" },
  { label: "ATS Simulator", href: "/dashboard/ats-simulator", icon: "🔎" },
  { label: "Tailor Workshop", href: "/dashboard/tailor-workshop", icon: "🪡" },
  { label: "Job Matching", href: "/dashboard/jobs", icon: "💼" },
  { label: "Skill Gap Analysis", href: "/dashboard/skills", icon: "🧩" },
  { label: "Learning Roadmap", href: "/dashboard/roadmap", icon: "🗺️" },
  { label: "Language & Excel Lab", href: "/dashboard/learning-lab", icon: "💻" },
  { label: "Regex Lab", href: "/dashboard/regex-lab", icon: "🧪" },
  { label: "Interactive Labs", href: "/dashboard/interactive-labs", icon: "🧬" },
  { label: "SQL, Data & ML Labs", href: "/dashboard/data-sql-labs", icon: "🗄️" },
  { label: "Knowledge & Exports", href: "/dashboard/advanced-tools", icon: "📦" },
  { label: "Part G Practice Modes", href: "/dashboard/part-g-practice", icon: "🎯" },
  { label: "Revision & Daily Log", href: "/dashboard/learning-tools", icon: "📚" },
  { label: "Integrations & Export", href: "/dashboard/platform-tools", icon: "🔌" },
  { label: "AI & Learning Science", href: "/dashboard/part-h-engineering", icon: "🧠" },
  { label: "Reliability & SLO Ops", href: "/dashboard/part-h-ops", icon: "🛡️" },
  { label: "AI Mock Interview", href: "/dashboard/interview", icon: "🎤" },
  { label: "Quick 5-Min Drills", href: "/dashboard/quick-drill", icon: "⏱️" },
  { label: "Company Prep", href: "/dashboard/company-prep", icon: "🏢" },
  { label: "System Design", href: "/dashboard/system-design", icon: "🏛️" },
  { label: "Study Planner", href: "/dashboard/study-planner", icon: "📅" },
  { label: "Bookmarks", href: "/dashboard/bookmarks", icon: "🔖" },
  { label: "Flashcards (SM-2)", href: "/dashboard/flashcards", icon: "🃏" },
  { label: "GitHub Review", href: "/dashboard/github-review", icon: "🐙" },
  { label: "STAR Story Bank", href: "/dashboard/stories", icon: "📖" },
  { label: "Mistake Notebook", href: "/dashboard/mistakes", icon: "📝" },
  { label: "Topic Mastery & JD", href: "/dashboard/mastery", icon: "📈" },
  { label: "Offer Calculator", href: "/dashboard/offer-calculator", icon: "💰" },
  { label: "Career Tools", href: "/dashboard/career-tools", icon: "🧰" },
  { label: "Drafts & Voice Pace", href: "/dashboard/career-drafts", icon: "✉️" },
  { label: "Personal Notes", href: "/dashboard/notes", icon: "🗒️" },
  { label: "Learning Journey", href: "/dashboard/journey", icon: "🧭" },
  { label: "AI Usage & Quota", href: "/dashboard/ai-usage", icon: "⚡" },
  { label: "Achievements", href: "/dashboard/achievements", icon: "🏆" },
  { label: "Interview History", href: "/dashboard/history", icon: "📋" },
  { label: "Analytics", href: "/dashboard/analytics", icon: "📊" },
  { label: "My Activity", href: "/dashboard/activity", icon: "🕒" },
  { label: "Profile", href: "/dashboard/profile", icon: "👤" },
  { label: "Settings", href: "/dashboard/settings", icon: "⚙️" },
];

function isLinkActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoggedIn } = useAuth();

  if (!isLoggedIn) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-[1440px]">
      <aside
        aria-label="Workspace sidebar"
        className="no-print hidden w-60 shrink-0 border-r border-gray-200 bg-white px-3 py-6 lg:block"
      >
        <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
          Career Platform
        </p>

        <nav className="mt-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const active = isLinkActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-cyan-500/10 text-blue-700 ring-1 ring-blue-200"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-100 bg-red-50/70 px-3 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              <span aria-hidden="true">🛡️</span>
              <span>Admin Console</span>
            </Link>
          )}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <CommandPalette />
        {children}
      </div>
    </div>
  );
}

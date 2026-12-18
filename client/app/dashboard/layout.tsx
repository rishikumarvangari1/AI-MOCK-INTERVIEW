"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  ClipboardList,
  Code2,
  FileText,
  LayoutDashboard,
  Map,
  Mic,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Puzzle,
  Search,
  Settings,
  ShieldCheck,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/Authcontent";
import CommandPalette from "@/components/CommandPalette";
import LoginPromptModal from "@/components/LoginPromptModal";

type SidebarItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type SidebarSection = {
  heading: string;
  items: SidebarItem[];
};

const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    heading: "Core",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Mock Interview", href: "/dashboard/interview", icon: Mic },
      { label: "Resume Analyzer", href: "/dashboard/resume", icon: FileText },
      { label: "Job Matching", href: "/dashboard/jobs", icon: Briefcase },
    ],
  },
  {
    heading: "Preparation",
    items: [
      { label: "Skill Gaps", href: "/dashboard/skills", icon: Puzzle },
      { label: "Learning Roadmap", href: "/dashboard/roadmap", icon: Map },
      { label: "Coding Labs", href: "/dashboard/learning-lab", icon: Code2 },
      { label: "System Design", href: "/dashboard/system-design", icon: Network },
    ],
  },
  {
    heading: "Insights & Account",
    items: [
      { label: "Interview History", href: "/dashboard/history", icon: ClipboardList },
      { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
      { label: "Profile", href: "/dashboard/profile", icon: User },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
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
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [promptState, setPromptState] = useState<{
    open: boolean;
    nextHref: string;
    actionLabel: string;
  }>({ open: false, nextHref: "/dashboard", actionLabel: "access this tool" });

  const showGuestDashboard = !isLoggedIn && pathname === "/dashboard";

  if (!isLoggedIn && !showGuestDashboard) {
    return <>{children}</>;
  }

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    item: { label: string; href: string }
  ) {
    setMobileOpen(false);
    if (!isLoggedIn && item.href !== "/dashboard") {
      e.preventDefault();
      setPromptState({
        open: true,
        nextHref: item.href,
        actionLabel: `open ${item.label}`,
      });
    }
  }

  function renderSidebarContent(isMobileDrawer: boolean) {
    return (
      <>
        <div className="flex items-center justify-between gap-2 pb-3">
          <span className="px-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-slate-500">
            Workspace
          </span>
          <button
            type="button"
            onClick={() =>
              isMobileDrawer ? setMobileOpen(false) : setDesktopOpen(false)
            }
            aria-label="Close left panel"
            title="Close left panel"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {isMobileDrawer ? (
              <X size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={15} strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>

        <Link
          href="/dashboard/search"
          onClick={(e) =>
            handleNavClick(e, { label: "Search & Tools", href: "/dashboard/search" })
          }
          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
            isLinkActive(pathname, "/dashboard/search")
              ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/50 dark:text-blue-200"
              : "border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300 hover:text-gray-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <Search size={14} strokeWidth={2} aria-hidden="true" />
            <span>Search &amp; All Tools</span>
          </span>
          <kbd className="rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-gray-400 dark:border-slate-600 dark:bg-slate-900">
            Ctrl K
          </kbd>
        </Link>

        <nav className="mt-4 space-y-4">
          {SIDEBAR_SECTIONS.map((section) => (
            <div key={section.heading}>
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-slate-500">
                {section.heading}
              </p>
              <div className="mt-1 space-y-0.5">
                {section.items.map((item) => {
                  const active = isLinkActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-cyan-500/10 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:ring-blue-800"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                      }`}
                    >
                      <Icon size={15} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {user?.role === "admin" && (
            <div className="border-t border-gray-100 pt-3 dark:border-slate-800">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl border border-red-100 bg-red-50/70 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <ShieldCheck size={15} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                <span>Admin Console</span>
              </Link>
            </div>
          )}
        </nav>
      </>
    );
  }

  return (
    <div className="relative mx-auto flex w-full max-w-[1440px] items-start">
      {/* Desktop Sticky Left Panel */}
      {desktopOpen && (
        <aside
          aria-label="Workspace sidebar"
          className="no-print hidden w-60 shrink-0 self-start border-r border-gray-200 bg-white px-3 py-4 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-[69px] lg:block lg:h-[calc(100vh-69px)] lg:overflow-y-auto"
        >
          {renderSidebarContent(false)}
        </aside>
      )}

      {/* Desktop Open Toggle (shown when panel is collapsed) */}
      {!desktopOpen && (
        <button
          type="button"
          onClick={() => setDesktopOpen(true)}
          aria-label="Open left panel"
          title="Open left panel"
          className="no-print fixed left-3 top-[82px] z-20 hidden items-center gap-1.5 rounded-full border border-gray-200 bg-white/95 px-3 py-2 text-xs font-semibold text-gray-700 shadow-md backdrop-blur-xs transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200 lg:inline-flex"
        >
          <PanelLeftOpen size={15} strokeWidth={2} aria-hidden="true" />
          <span>Panel</span>
        </button>
      )}

      {/* Mobile Open Toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open left panel"
        className="no-print fixed bottom-5 left-5 z-30 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/95 px-3.5 py-2.5 text-xs font-semibold text-gray-800 shadow-lg backdrop-blur-xs transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 lg:hidden"
      >
        <PanelLeftOpen size={15} strokeWidth={2} aria-hidden="true" />
        <span>Menu</span>
      </button>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <aside
            aria-label="Workspace mobile sidebar"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-64 overflow-y-auto border-r border-gray-200 bg-white px-3 py-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        {isLoggedIn && <CommandPalette />}
        {children}
      </div>

      <LoginPromptModal
        open={promptState.open}
        onClose={() => setPromptState((prev) => ({ ...prev, open: false }))}
        nextHref={promptState.nextHref}
        actionLabel={promptState.actionLabel}
      />
    </div>
  );
}

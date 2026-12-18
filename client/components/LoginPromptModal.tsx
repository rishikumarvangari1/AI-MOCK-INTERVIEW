"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Lock, UserPlus, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

type LoginPromptModalProps = {
  open: boolean;
  onClose: () => void;
  nextHref?: string;
  actionLabel?: string;
};

export default function LoginPromptModal({
  open,
  onClose,
  nextHref = "/dashboard",
  actionLabel = "use this feature",
}: LoginPromptModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const safeNext =
    nextHref.startsWith("/") && !nextHref.startsWith("//")
      ? nextHref
      : "/dashboard";
  const encodedNext = encodeURIComponent(safeNext);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-prompt-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
        >
          <X size={15} strokeWidth={2} aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3">
          <BrandLogo size="lg" />
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              <Lock size={10} strokeWidth={2.5} aria-hidden="true" />
              Account Required
            </span>
            <h2
              id="login-prompt-title"
              className="mt-1 text-lg font-extrabold tracking-tight text-gray-900 dark:text-white"
            >
              Sign in to {actionLabel}
            </h2>
          </div>
        </div>

        <p className="mt-4 text-xs leading-5 text-gray-600 dark:text-slate-300">
          You are currently browsing the Dashboard in preview mode. Sign in or
          create a free account to save interview sessions, analyze your resume,
          and unlock personalized AI tracking.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href={`/login?next=${encodedNext}`}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-md transition hover:opacity-95"
          >
            Sign In to Continue
            <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
          </Link>

          <Link
            href={`/register?next=${encodedNext}`}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-xs font-bold text-gray-800 transition hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <UserPlus size={14} strokeWidth={2} aria-hidden="true" />
            Create Free Account
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="mt-1 rounded-full py-2 text-xs font-semibold text-gray-500 transition hover:text-gray-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Continue Previewing Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

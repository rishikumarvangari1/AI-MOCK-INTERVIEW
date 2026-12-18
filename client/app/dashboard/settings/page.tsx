"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { KeyRound, LogOut, Moon, ShieldCheck, Sun } from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/Authcontent";
import AccentPalettePicker from "@/components/AccentPalettePicker";
import { apiRequest } from "@/lib/api";

function SettingsWorkspace() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setChangingPassword(true);
    try {
      const res = await apiRequest<{ message?: string }>("/api/auth/change-password", {
        method: "POST",
        body: {
          currentPassword,
          newPassword,
          confirmNewPassword,
        },
      });
      setPasswordSuccess(res.message || "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : "Unable to update password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-16 pt-8 text-gray-900">
      <div className="mx-auto max-w-3xl px-6 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Workspace Configuration
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900">
            Settings
          </h1>
        </div>

        {/* Appearance */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900">Appearance</h2>
          <p className="mt-1 text-xs text-gray-500">
            Switch between Light and Dark themes across the entire platform.
          </p>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setTheme("light")}
              suppressHydrationWarning
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-xs font-bold transition ${
                theme === "light"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Sun size={15} strokeWidth={2} aria-hidden="true" />
              Light Theme
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              suppressHydrationWarning
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-xs font-bold transition ${
                theme === "dark"
                  ? "border-indigo-500 bg-indigo-950 text-indigo-200"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Moon size={15} strokeWidth={2} aria-hidden="true" />
              Dark Theme
            </button>
          </div>
        </section>

        {/* F64 Accent Colour Personalisation */}
        <AccentPalettePicker />

        {/* Account & Security */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900">Account & Security</h2>
          <p className="mt-1 text-xs text-gray-500">
            Signed in as <strong>{user?.email}</strong> ({user?.role || "student"})
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/forgot-password"
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <KeyRound size={13} strokeWidth={2} aria-hidden="true" />
              Reset Password
            </Link>
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ShieldCheck size={13} strokeWidth={2} aria-hidden="true" />
              Privacy, Consent &amp; Data Export
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut size={13} strokeWidth={2} aria-hidden="true" />
              Sign Out
            </button>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="mt-6 space-y-3 border-t border-gray-100 pt-5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Change Password
            </h3>
            {passwordError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {passwordError}
              </p>
            )}
            {passwordSuccess && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {passwordSuccess}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="password"
                aria-label="Current password"
                required
                minLength={6}
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
              />
              <input
                type="password"
                aria-label="New password"
                required
                minLength={6}
                maxLength={128}
                placeholder="New password (6+ chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
              />
              <input
                type="password"
                aria-label="Confirm new password"
                required
                minLength={6}
                maxLength={128}
                placeholder="Confirm new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={changingPassword}
              className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {changingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedRoute>
      <SettingsWorkspace />
    </ProtectedRoute>
  );
}

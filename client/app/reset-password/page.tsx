"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/api";
import "../login/page.css";

function ResetPasswordInner() {
  const params = useSearchParams();
  const queryToken = params.get("token") || "";
  const [manualToken, setManualToken] = useState<string | null>(null);
  const token = manualToken ?? queryToken;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifyingToken, setVerifyingToken] = useState(false);
  const [account, setAccount] = useState<{ name: string; email: string } | null>(
    null
  );
  const [tokenError, setTokenError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const passwordHasMinimumLength = password.length >= 8;
  const passwordHasLetter = /[a-z]/i.test(password);
  const passwordHasNumber = /\d/.test(password);
  const passwordIsStrong =
    passwordHasMinimumLength && passwordHasLetter && passwordHasNumber;

  const verifyResetToken = useCallback(async (value: string) => {
    const resetToken = value.trim();
    if (!resetToken) return;

    setAccount(null);
    setTokenError("");
    setVerifyingToken(true);
    try {
      const result = await apiRequest<{
        account: { name: string; email: string };
      }>("/api/auth/verify-reset-token", {
        method: "POST",
        body: { token: resetToken },
        skipAuth: true,
      });
      setAccount(result.account);
    } catch (err) {
      setTokenError(
        err instanceof Error ? err.message : "Unable to verify reset token."
      );
    } finally {
      setVerifyingToken(false);
    }
  }, []);

  useEffect(() => {
    if (!queryToken) return;
    const timer = window.setTimeout(() => {
      void verifyResetToken(queryToken);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [queryToken, verifyResetToken]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setSuccess("");

    if (!token.trim()) {
      setError("Reset token is required.");
      return;
    }
    if (!passwordIsStrong) {
      setError("Use at least 8 characters, including a letter and a number.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiRequest<{ message: string }>(
        "/api/auth/reset-password",
        {
          method: "POST",
          body: { token: token.trim(), password },
          skipAuth: true,
        }
      );
      setSuccess(res.message);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="reset-heading">
        <div className="login-logo">
          <span>AI</span>
        </div>

        <div className="login-heading">
          <h1 id="reset-heading">Choose New Password</h1>
          <p>
            Your reset link includes a secure token. If it is not shown below,
            paste the token from your email.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label htmlFor="reset-token">Reset Token</label>
            <input
              id="reset-token"
              type="text"
              value={token}
              onChange={(e) => {
                setManualToken(e.target.value);
                setAccount(null);
                setTokenError("");
              }}
              onBlur={() => {
                if (token !== queryToken) void verifyResetToken(token);
              }}
              placeholder="Paste reset token"
              disabled={loading}
              required
            />
          </div>

          {verifyingToken && (
            <p role="status" className="mb-4 text-xs text-gray-600 dark:text-gray-300">
              Verifying reset token...
            </p>
          )}

          {account && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900"
            >
              <p>Password reset for:</p>
              <p className="mt-1 font-semibold">
                {account.name} ({account.email})
              </p>
            </div>
          )}

          {tokenError && (
            <div className="login-error" role="alert">
              {tokenError}
            </div>
          )}

          <div className="login-form-group">
            <label htmlFor="reset-password">New Password</label>
            <div className="password-wrapper">
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide new password" : "Show new password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
            <ul
              className="mt-2 space-y-1 text-xs text-gray-600 dark:text-gray-300"
              aria-live="polite"
            >
              <li>{passwordHasMinimumLength ? "✓" : "•"} At least 8 characters</li>
              <li>{passwordHasLetter ? "✓" : "•"} At least one letter</li>
              <li>{passwordHasNumber ? "✓" : "•"} At least one number</li>
            </ul>
          </div>

          <div className="login-form-group">
            <label htmlFor="reset-confirm">Confirm New Password</label>
            <div className="password-wrapper">
              <input
                id="reset-confirm"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                disabled={loading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={
                  showConfirmPassword
                    ? "Hide password confirmation"
                    : "Show password confirmation"
                }
                aria-pressed={showConfirmPassword}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-800"
            >
              {success}{" "}
              <Link href="/login" className="font-bold text-blue-700 underline">
                Sign in now →
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="login-submit-button"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[60vh] items-center justify-center bg-gray-50">
          <p className="text-sm text-gray-500">Loading reset form...</p>
        </main>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/api";
import "../login/page.css";

function ResetPasswordInner() {
  const params = useSearchParams();
  const queryToken = params.get("token") || "";
  const queryEmail = params.get("email") || "";
  const queryOtp = (params.get("otp") || "").replace(/\D/g, "").slice(0, 6);
  const wasSent = params.get("sent") === "1";

  const [email, setEmail] = useState(queryEmail);
  const [otp, setOtp] = useState(queryOtp);
  const [manualToken, setManualToken] = useState<string | null>(null);
  const token = manualToken ?? queryToken;
  const isTokenMode = Boolean(queryToken && !queryEmail && !otp);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState(
    wasSent && queryEmail
      ? `We sent a 6-digit OTP to ${queryEmail}. It expires in 15 minutes.`
      : ""
  );
  const [verifying, setVerifying] = useState(false);
  const [account, setAccount] = useState<{ name: string; email: string } | null>(
    null
  );
  const [verifyError, setVerifyError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const passwordHasMinimumLength = password.length >= 8;
  const passwordHasLetter = /[a-z]/i.test(password);
  const passwordHasNumber = /\d/.test(password);
  const passwordIsStrong =
    passwordHasMinimumLength && passwordHasLetter && passwordHasNumber;

  const verifyResetOtp = useCallback(async (targetEmail: string, code: string) => {
    const cleanEmail = targetEmail.trim();
    const cleanOtp = code.trim();
    if (!cleanEmail || !/^\d{6}$/.test(cleanOtp)) return;

    setAccount(null);
    setVerifyError("");
    setVerifying(true);
    try {
      const result = await apiRequest<{
        account: { name: string; email: string };
      }>("/api/auth/verify-reset-otp", {
        method: "POST",
        body: { email: cleanEmail, otp: cleanOtp },
        skipAuth: true,
      });
      setAccount(result.account);
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : "Unable to verify OTP."
      );
    } finally {
      setVerifying(false);
    }
  }, []);

  const verifyResetToken = useCallback(async (value: string) => {
    const resetToken = value.trim();
    if (!resetToken) return;

    setAccount(null);
    setVerifyError("");
    setVerifying(true);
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
      setVerifyError(
        err instanceof Error ? err.message : "Unable to verify reset token."
      );
    } finally {
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    if (isTokenMode && queryToken) {
      const timer = window.setTimeout(() => {
        void verifyResetToken(queryToken);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (email.trim() && /^\d{6}$/.test(otp)) {
      const timer = window.setTimeout(() => {
        void verifyResetOtp(email, otp);
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [isTokenMode, queryToken, email, otp, verifyResetToken, verifyResetOtp]);

  async function handleResendOtp() {
    if (resending || loading) return;
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Enter your account email first to resend the OTP.");
      return;
    }

    setError("");
    setVerifyError("");
    setResendNotice("");
    setAccount(null);
    try {
      setResending(true);
      const res = await apiRequest<{ message: string; devResetOtp?: string }>(
        "/api/auth/forgot-password",
        {
          method: "POST",
          body: { email: cleanEmail },
          skipAuth: true,
        }
      );
      if (res.devResetOtp) {
        setOtp(res.devResetOtp);
        setResendNotice(`Dev OTP generated: ${res.devResetOtp}`);
      } else {
        setResendNotice(`A new 6-digit OTP has been sent to ${cleanEmail}.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setSuccess("");

    if (isTokenMode) {
      if (!token.trim()) {
        setError("Reset token is required.");
        return;
      }
    } else {
      if (!email.trim()) {
        setError("Account email is required.");
        return;
      }
      if (!/^\d{6}$/.test(otp.trim())) {
        setError("Please enter the 6-digit verification OTP.");
        return;
      }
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
          body: isTokenMode
            ? { token: token.trim(), password, confirmPassword }
            : { email: email.trim(), otp: otp.trim(), password, confirmPassword },
          skipAuth: true,
        }
      );
      setSuccess(res.message);
      setPassword("");
      setConfirmPassword("");
      setOtp("");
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
          <h1 id="reset-heading">Verify OTP &amp; Reset</h1>
          <p>
            {isTokenMode
              ? "Confirm your reset token and choose a new password."
              : "Enter the 6-digit OTP sent to your email and choose a new password."}
          </p>
        </div>

        {resendNotice && !success && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs leading-5 text-indigo-900"
          >
            {resendNotice}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isTokenMode ? (
            <div className="login-form-group">
              <label htmlFor="reset-token">Reset Token</label>
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => {
                  setManualToken(e.target.value);
                  setAccount(null);
                  setVerifyError("");
                }}
                onBlur={() => {
                  if (token !== queryToken) void verifyResetToken(token);
                }}
                placeholder="Paste reset token"
                disabled={loading}
                required
              />
            </div>
          ) : (
            <>
              <div className="login-form-group">
                <label htmlFor="reset-email">Account Email</label>
                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setAccount(null);
                    setVerifyError("");
                  }}
                  placeholder="you@example.com"
                  disabled={loading}
                  required
                />
              </div>

              <div className="login-form-group">
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="reset-otp" className="!mb-0">
                    6-Digit OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleResendOtp()}
                    disabled={resending || loading}
                    className="text-xs font-semibold text-blue-600 hover:underline disabled:opacity-50"
                  >
                    {resending ? "Sending..." : "Resend OTP"}
                  </button>
                </div>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setOtp(digits);
                    setAccount(null);
                    setVerifyError("");
                  }}
                  placeholder="000000"
                  className="text-center font-mono text-lg font-bold tracking-[0.45em]"
                  disabled={loading}
                  required
                />
              </div>
            </>
          )}

          {verifying && (
            <p
              role="status"
              className="mb-4 text-xs text-gray-600 dark:text-gray-300"
            >
              Verifying OTP...
            </p>
          )}

          {account && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900"
            >
              <p>Verified account:</p>
              <p className="mt-1 font-semibold">
                {account.name} ({account.email})
              </p>
            </div>
          )}

          {verifyError && (
            <div className="login-error" role="alert">
              {verifyError}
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
              <li className="flex items-center gap-1.5">
                {passwordHasMinimumLength ? (
                  <Check size={12} strokeWidth={2.5} className="text-emerald-600" aria-hidden="true" />
                ) : (
                  <Circle size={8} className="text-gray-400" aria-hidden="true" />
                )}
                At least 8 characters
              </li>
              <li className="flex items-center gap-1.5">
                {passwordHasLetter ? (
                  <Check size={12} strokeWidth={2.5} className="text-emerald-600" aria-hidden="true" />
                ) : (
                  <Circle size={8} className="text-gray-400" aria-hidden="true" />
                )}
                At least one letter
              </li>
              <li className="flex items-center gap-1.5">
                {passwordHasNumber ? (
                  <Check size={12} strokeWidth={2.5} className="text-emerald-600" aria-hidden="true" />
                ) : (
                  <Circle size={8} className="text-gray-400" aria-hidden="true" />
                )}
                At least one number
              </li>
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

        <p className="mt-5 text-center text-xs text-gray-600">
          Need a new code?{" "}
          <Link href="/forgot-password" className="font-semibold text-blue-600">
            Request OTP
          </Link>{" "}
          &middot;{" "}
          <Link href="/login" className="font-semibold text-blue-600">
            Back to login
          </Link>
        </p>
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

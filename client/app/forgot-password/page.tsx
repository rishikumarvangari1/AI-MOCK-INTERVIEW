"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/api";
import "../login/page.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [message, setMessage] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [account, setAccount] = useState<{ name: string; email: string } | null>(
    null
  );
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

  useEffect(() => {
    if (!otpSent || !email.trim() || !/^\d{6}$/.test(otp)) return;
    const timer = window.setTimeout(() => {
      void verifyResetOtp(email, otp);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [otpSent, email, otp, verifyResetOtp]);

  async function requestOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (sending || resetting) return;
    setError("");
    setVerifyError("");
    setMessage("");
    setDevOtp("");
    setAccount(null);
    setSuccess("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your account email address.");
      return;
    }

    try {
      setSending(true);
      const res = await apiRequest<{
        message: string;
        devResetOtp?: string;
        notice?: string;
      }>("/api/auth/forgot-password", {
        method: "POST",
        body: { email: trimmedEmail },
        skipAuth: true,
      });

      setOtpSent(true);
      if (res.devResetOtp) {
        setDevOtp(res.devResetOtp);
        setOtp(res.devResetOtp);
        setMessage(res.notice || res.message);
      } else {
        setOtp("");
        setMessage(
          `A 6-digit OTP has been sent to ${trimmedEmail}. Enter it below within 15 minutes.`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send password reset OTP."
      );
    } finally {
      setSending(false);
    }
  }

  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (resetting || sending) return;
    setError("");
    setSuccess("");

    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    if (!cleanEmail) {
      setError("Please enter your account email address.");
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError("Please enter the 6-digit OTP from your email.");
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
      setResetting(true);
      const res = await apiRequest<{ message: string }>(
        "/api/auth/reset-password",
        {
          method: "POST",
          body: {
            email: cleanEmail,
            otp: cleanOtp,
            password,
            confirmPassword,
          },
          skipAuth: true,
        }
      );
      setSuccess(res.message);
      setPassword("");
      setConfirmPassword("");
      setOtp("");
      setAccount(null);
      setMessage("");
      setDevOtp("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to reset password."
      );
    } finally {
      setResetting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="forgot-heading">
        <div className="login-logo">
          <span>AI</span>
        </div>

        <div className="login-heading">
          <h1 id="forgot-heading">Reset Password</h1>
          <p>
            {otpSent
              ? "Enter the 6-digit OTP from your email and choose a new password"
              : "Enter your email to receive a 6-digit verification OTP"}
          </p>
        </div>

        {!otpSent ? (
          <form onSubmit={requestOtp}>
            <div className="login-form-group">
              <label htmlFor="forgot-email">Email Address</label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={sending}
                required
              />
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="login-submit-button"
            >
              {sending ? "Sending OTP..." : "Send Reset OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit}>
            <div className="login-form-group">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="forgot-email" className="!mb-0">
                  Email Address
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setError("");
                    setVerifyError("");
                    setMessage("");
                    setDevOtp("");
                    setAccount(null);
                    setSuccess("");
                  }}
                  disabled={sending || resetting}
                  className="text-xs font-semibold text-blue-600 hover:underline disabled:opacity-50"
                >
                  Change email
                </button>
              </div>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setAccount(null);
                  setVerifyError("");
                }}
                disabled={sending || resetting}
                required
              />
            </div>

            {message && !success && (
              <div
                role="status"
                className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs leading-5 text-indigo-900"
              >
                <p>{message}</p>
                {devOtp && (
                  <code className="mt-2 block rounded bg-white p-2 text-center text-base font-bold tracking-[0.35em] text-gray-900">
                    {devOtp}
                  </code>
                )}
              </div>
            )}

            <div className="login-form-group">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="forgot-otp" className="!mb-0">
                  6-Digit OTP
                </label>
                <button
                  type="button"
                  onClick={() => void requestOtp()}
                  disabled={sending || resetting}
                  className="text-xs font-semibold text-blue-600 hover:underline disabled:opacity-50"
                >
                  {sending ? "Sending..." : "Resend OTP"}
                </button>
              </div>
              <input
                id="forgot-otp"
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
                disabled={resetting}
                required
              />
            </div>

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
              <label htmlFor="forgot-new-password">New Password</label>
              <div className="password-wrapper">
                <input
                  id="forgot-new-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  disabled={resetting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={
                    showPassword ? "Hide new password" : "Show new password"
                  }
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
              <label htmlFor="forgot-confirm-password">Confirm New Password</label>
              <div className="password-wrapper">
                <input
                  id="forgot-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  disabled={resetting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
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
                <Link
                  href="/login"
                  className="font-bold text-blue-700 underline"
                >
                  Sign in now →
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={resetting}
              className="login-submit-button"
            >
              {resetting ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-gray-600">
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold text-blue-600">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}

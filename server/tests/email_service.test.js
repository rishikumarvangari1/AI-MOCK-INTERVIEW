const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const nodemailer = require("nodemailer");
const {
  buildResetPasswordUrl,
  sendPasswordResetEmail,
  sendPasswordResetConfirmationEmail,
} = require("../src/services/emailService");

describe("Password reset email delivery", () => {
  it("sends the reset link to the account email passed for that request", async () => {
    const envKeys = [
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_USER",
      "SMTP_PASSWORD",
      "SMTP_FROM",
      "FRONTEND_URL",
      "CLIENT_URL",
    ];
    const previousEnv = Object.fromEntries(
      envKeys.map((key) => [key, process.env[key]])
    );
    const originalCreateTransport = nodemailer.createTransport;
    let message;

    try {
      process.env.SMTP_HOST = "smtp.example.test";
      process.env.SMTP_PORT = "587";
      process.env.SMTP_USER = "sender@example.test";
      process.env.SMTP_PASSWORD = "test-smtp-password";
      process.env.SMTP_FROM = "sender@example.test";
      process.env.FRONTEND_URL = "https://interview.example.test";
      process.env.CLIENT_URL = "https://interview.example.test";
      nodemailer.createTransport = () => ({
        sendMail: async (mail) => {
          message = mail;
          return { accepted: [mail.to] };
        },
      });

      const result = await sendPasswordResetEmail({
        to: "another-user@example.com",
        name: "Another User",
        resetToken: "a1b2c3d4",
      });

      assert.equal(result.sent, true);
      assert.equal(message.to, "another-user@example.com");
      assert.equal(message.from.address, "sender@example.test");
      assert.match(message.text, /https:\/\/interview\.example\.test\/reset-password\?token=a1b2c3d4/);
      assert.match(message.html, /https:\/\/interview\.example\.test\/reset-password\?token=a1b2c3d4/);
    } finally {
      nodemailer.createTransport = originalCreateTransport;
      for (const key of envKeys) {
        if (previousEnv[key] === undefined) delete process.env[key];
        else process.env[key] = previousEnv[key];
      }
    }
  });

  it("uses an allowed production frontend override in the reset link", async () => {
    const envKeys = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_FROM", "FRONTEND_URL", "CLIENT_URL", "NODE_ENV"];
    const previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
    const originalCreateTransport = nodemailer.createTransport;
    let message;

    try {
      process.env.NODE_ENV = "production";
      process.env.SMTP_HOST = "smtp.example.test";
      process.env.SMTP_PORT = "587";
      process.env.SMTP_USER = "sender@example.test";
      process.env.SMTP_PASSWORD = "test-smtp-password";
      process.env.SMTP_FROM = "sender@example.test";
      process.env.FRONTEND_URL = "http://localhost:3000";
      process.env.CLIENT_URL = "http://localhost:3000";
      nodemailer.createTransport = () => ({
        sendMail: async (mail) => {
          message = mail;
          return { accepted: [mail.to] };
        },
      });

      const result = await sendPasswordResetEmail({
        to: "another-user@example.com",
        name: "Another User",
        resetToken: "override-token",
        frontendUrl: "https://ai-mock-interview-lilac-omega.vercel.app",
      });

      assert.equal(result.sent, true);
      assert.match(message.text, /https:\/\/ai-mock-interview-lilac-omega\.vercel\.app\/reset-password\?token=override-token/);
    } finally {
      nodemailer.createTransport = originalCreateTransport;
      for (const key of envKeys) {
        if (previousEnv[key] === undefined) delete process.env[key];
        else process.env[key] = previousEnv[key];
      }
    }
  });

  it("rejects a reset link that would point to localhost in production", () => {
    const previousEnv = {
      NODE_ENV: process.env.NODE_ENV,
      FRONTEND_URL: process.env.FRONTEND_URL,
      CLIENT_URL: process.env.CLIENT_URL,
    };

    try {
      process.env.NODE_ENV = "production";
      process.env.FRONTEND_URL = "http://localhost:3000";
      process.env.CLIENT_URL = "http://localhost:3000";

      assert.throws(
        () => buildResetPasswordUrl("test-token"),
        /FRONTEND_URL must be a valid HTTPS URL in production/
      );
    } finally {
      for (const [key, value] of Object.entries(previousEnv)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it("falls back from SMTP port 587 to port 465", async () => {
    const envKeys = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "SMTP_FROM", "FRONTEND_URL", "CLIENT_URL"];
    const previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
    const originalCreateTransport = nodemailer.createTransport;
    const ports = [];

    try {
      process.env.SMTP_HOST = "smtp.example.test";
      process.env.SMTP_PORT = "587";
      process.env.SMTP_USER = "sender@example.test";
      process.env.SMTP_PASSWORD = "test-smtp-password";
      process.env.SMTP_FROM = "sender@example.test";
      process.env.FRONTEND_URL = "https://interview.example.test";
      nodemailer.createTransport = (options) => {
        ports.push(options.port);
        if (options.port === 587) {
          return {
            sendMail: async () => { throw new Error("Connection timeout"); },
            close: () => {},
          };
        }
        return {
          sendMail: async (mail) => ({ accepted: [mail.to] }),
          close: () => {},
        };
      };

      const result = await sendPasswordResetEmail({
        to: "another-user@example.com",
        name: "Another User",
        resetToken: "fallback-token",
      });

      assert.equal(result.sent, true);
      assert.deepEqual(ports, [587, 465]);
    } finally {
      nodemailer.createTransport = originalCreateTransport;
      for (const key of envKeys) {
        if (previousEnv[key] === undefined) delete process.env[key];
        else process.env[key] = previousEnv[key];
      }
    }
  });

  it("does not report success when the SMTP server rejects the recipient", async () => {
    const envKeys = [
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_USER",
      "SMTP_PASSWORD",
      "SMTP_FROM",
      "FRONTEND_URL",
      "CLIENT_URL",
    ];
    const previousEnv = Object.fromEntries(
      envKeys.map((key) => [key, process.env[key]])
    );
    const originalCreateTransport = nodemailer.createTransport;

    try {
      process.env.SMTP_HOST = "smtp.example.test";
      process.env.SMTP_PORT = "587";
      process.env.SMTP_USER = "sender@example.test";
      process.env.SMTP_PASSWORD = "test-smtp-password";
      process.env.SMTP_FROM = "sender@example.test";
      process.env.FRONTEND_URL = "https://interview.example.test";
      process.env.CLIENT_URL = "https://interview.example.test";
      nodemailer.createTransport = () => ({
        sendMail: async () => ({
          accepted: [],
          rejected: ["another-user@example.com"],
        }),
      });

      await assert.rejects(
        sendPasswordResetEmail({
          to: "another-user@example.com",
          name: "Another User",
          resetToken: "a1b2c3d4",
        }),
        /SMTP server did not accept the password reset recipient/
      );
    } finally {
      nodemailer.createTransport = originalCreateTransport;
      for (const key of envKeys) {
        if (previousEnv[key] === undefined) delete process.env[key];
        else process.env[key] = previousEnv[key];
      }
    }
  });

  it("renders a clean site-themed HTML email with 6-digit OTP and escaped user name", async () => {
    const envKeys = [
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_USER",
      "SMTP_PASSWORD",
      "SMTP_FROM",
      "FRONTEND_URL",
      "CLIENT_URL",
    ];
    const previousEnv = Object.fromEntries(
      envKeys.map((key) => [key, process.env[key]])
    );
    const originalCreateTransport = nodemailer.createTransport;
    const messages = [];

    try {
      process.env.SMTP_HOST = "smtp.example.test";
      process.env.SMTP_PORT = "587";
      process.env.SMTP_USER = "sender@example.test";
      process.env.SMTP_PASSWORD = "test-smtp-password";
      process.env.SMTP_FROM = "sender@example.test";
      process.env.FRONTEND_URL = "https://interview.example.test";
      process.env.CLIENT_URL = "https://interview.example.test";
      nodemailer.createTransport = () => ({
        sendMail: async (mail) => {
          messages.push(mail);
          return { accepted: [mail.to] };
        },
        close: () => {},
      });

      const otpResult = await sendPasswordResetEmail({
        to: "student@example.com",
        name: "Rishi <script>alert(1)</script>",
        otp: "482915",
      });
      assert.equal(otpResult.sent, true);

      const resetMail = messages[0];
      assert.equal(resetMail.subject, "Your AI Mock Interview password reset OTP");
      assert.match(resetMail.text, /OTP:\s*482915/);
      assert.doesNotMatch(resetMail.text, /https?:\/\//);
      assert.match(resetMail.html, /482915/);
      assert.match(resetMail.html, /#F5F7FC/);
      assert.match(resetMail.html, /#7554E8/);
      assert.doesNotMatch(resetMail.html, /reset-password/);
      assert.doesNotMatch(resetMail.html, /<script>/);
      assert.doesNotMatch(resetMail.html, /\?token=/);

      const confirmResult = await sendPasswordResetConfirmationEmail({
        to: "student@example.com",
        name: "Rishi",
      });
      assert.equal(confirmResult.sent, true);
      assert.match(messages[1].html, /Password Updated/);
      assert.match(messages[1].html, /#F5F7FC/);
    } finally {
      nodemailer.createTransport = originalCreateTransport;
      for (const key of envKeys) {
        if (previousEnv[key] === undefined) delete process.env[key];
        else process.env[key] = previousEnv[key];
      }
    }
  });

  it("handles non-JSON Apps Script error responses cleanly without throwing SyntaxError", async () => {
    const envKeys = ["EMAIL_API_URL", "EMAIL_API_SECRET", "FRONTEND_URL", "CLIENT_URL"];
    const previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
    const originalFetch = global.fetch;

    try {
      process.env.EMAIL_API_URL = "https://script.google.com/macros/s/test/exec";
      process.env.EMAIL_API_SECRET = "test-apps-script-secret";
      process.env.FRONTEND_URL = "https://interview.example.test";
      process.env.CLIENT_URL = "https://interview.example.test";
      global.fetch = async () => ({
        ok: false,
        status: 502,
        text: async () => "<html>Bad Gateway</html>",
      });

      await assert.rejects(
        () =>
          sendPasswordResetEmail({
            to: "student@example.com",
            name: "Rishi",
            otp: "482915",
          }),
        (err) => err.message.includes("status 502")
      );
    } finally {
      global.fetch = originalFetch;
      for (const key of envKeys) {
        if (previousEnv[key] === undefined) delete process.env[key];
        else process.env[key] = previousEnv[key];
      }
    }
  });
});

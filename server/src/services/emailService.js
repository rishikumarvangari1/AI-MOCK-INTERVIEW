const nodemailer = require("nodemailer");
const { getConfig, isPlaceholderValue } = require("../config/env");
const logger = require("../utils/logger");

function isSmtpConfigured(config = getConfig()) {
  return (
    Boolean(config.smtpHost) &&
    Boolean(config.smtpUser) &&
    Boolean(config.smtpPassword) &&
    !isPlaceholderValue(config.smtpHost) &&
    !isPlaceholderValue(config.smtpUser) &&
    !isPlaceholderValue(config.smtpPassword)
  );
}

function buildResetPasswordUrl(rawToken, frontendUrlOverride) {
  const config = getConfig();
  const frontendUrl = String(frontendUrlOverride || config.frontendUrl || "").replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    let parsedUrl;
    try {
      parsedUrl = new URL(frontendUrl);
    } catch {
      throw new Error("FRONTEND_URL must be a valid HTTPS URL in production.");
    }

    if (
      parsedUrl.protocol !== "https:" ||
      ["localhost", "127.0.0.1", "::1"].includes(parsedUrl.hostname)
    ) {
      throw new Error("FRONTEND_URL must be a valid HTTPS URL in production.");
    }
  }

  return `${frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    requireTLS: config.smtpPort !== 465,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    tls: {
      minVersion: "TLSv1.2",
    },
    auth: {
      user: config.smtpUser,
      pass: config.smtpPassword,
    },
  });
}

function getSmtpPortCandidates(config) {
  const configured = Number(config.smtpPort);
  if (configured === 465) return [465, 587];
  return [configured || 587, 465];
}

async function sendWithSmtpFallback(config, mail) {
  let lastError;

  for (const port of getSmtpPortCandidates(config)) {
    const transporter = createTransporter({ ...config, smtpPort: port });
    try {
      const info = await transporter.sendMail(mail);
      return info;
    } catch (error) {
      lastError = error;
    } finally {
      if (typeof transporter.close === "function") {
        transporter.close();
      }
    }
  }

  throw lastError || new Error("SMTP delivery failed.");
}

function isRecipientAccepted(info, recipient) {
  const expected = recipient.trim().toLowerCase();
  return (
    Array.isArray(info?.accepted) &&
    info.accepted.some((entry) => {
      const address =
        typeof entry === "string" ? entry : entry?.address;
      return typeof address === "string" && address.trim().toLowerCase() === expected;
    })
  );
}

function getFromAddress(config) {
  const address =
    config.smtpFrom && !isPlaceholderValue(config.smtpFrom)
      ? config.smtpFrom
      : config.smtpUser;

  return {
    name: config.smtpFromName || "AI Mock Interview",
    address,
  };
}

async function sendPasswordResetEmail({ to, name, resetToken, frontendUrl }) {
  const config = getConfig();

  if (!isSmtpConfigured(config)) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const resetUrl = buildResetPasswordUrl(resetToken, frontendUrl);
  const safeName = typeof name === "string" && name.trim() ? name.trim() : "there";

  const info = await sendWithSmtpFallback(config, {
    from: getFromAddress(config),
    to,
    subject: "Reset your AI Mock Interview password",
    text: [
      `Hi ${safeName},`,
      "",
      "We received a request to reset your AI Mock Interview account password.",
      "Use the link below within 30 minutes to choose a new password:",
      "",
      resetUrl,
      "",
      "If you did not request a password reset, you can safely ignore this email.",
    ].join("\n"),
    html: [
      `<p>Hi ${safeName.replace(/[<>&"]/g, "")},</p>`,
      "<p>We received a request to reset your <strong>AI Mock Interview</strong> account password.</p>",
      `<p><a href="${resetUrl}">Reset Password</a> (valid for 30 minutes)</p>`,
      `<p>If the button does not work, copy and paste this URL into your browser:<br /><code>${resetUrl}</code></p>`,
      "<p>If you did not request a password reset, you can safely ignore this email.</p>",
    ].join("\n"),
  });

  if (!isRecipientAccepted(info, to)) {
    throw new Error("SMTP server did not accept the password reset recipient.");
  }

  logger.info("password_reset_email_sent", {
    recipientDomain: typeof to === "string" && to.includes("@") ? to.split("@")[1] : "unknown",
  });

  return { sent: true };
}

async function sendPasswordResetConfirmationEmail({ to, name }) {
  const config = getConfig();
  if (!isSmtpConfigured(config)) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const safeName = typeof name === "string" && name.trim() ? name.trim() : "there";

  const info = await sendWithSmtpFallback(config, {
    from: getFromAddress(config),
    to,
    subject: "Your AI Mock Interview password was updated",
    text: [
      `Hi ${safeName},`,
      "",
      "This is a confirmation that your AI Mock Interview account password was successfully changed.",
      "If you did not make this change, please reset your password immediately.",
    ].join("\n"),
    html: [
      `<p>Hi ${safeName.replace(/[<>&"]/g, "")},</p>`,
      "<p>This is a confirmation that your <strong>AI Mock Interview</strong> account password was successfully changed.</p>",
      "<p>If you did not make this change, please reset your password immediately.</p>",
    ].join("\n"),
  });

  if (!isRecipientAccepted(info, to)) {
    throw new Error("SMTP server did not accept the password confirmation recipient.");
  }

  logger.info("password_reset_confirmation_sent", {
    recipientDomain: typeof to === "string" && to.includes("@") ? to.split("@")[1] : "unknown",
  });

  return { sent: true };
}

module.exports = {
  isSmtpConfigured,
  buildResetPasswordUrl,
  sendPasswordResetEmail,
  sendPasswordResetConfirmationEmail,
};

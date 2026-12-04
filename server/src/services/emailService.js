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

function buildResetPasswordUrl(rawToken) {
  const { frontendUrl } = getConfig();
  return `${frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
}

async function sendPasswordResetEmail({ to, name, resetToken }) {
  const config = getConfig();

  if (!isSmtpConfigured(config)) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPassword,
    },
  });

  const resetUrl = buildResetPasswordUrl(resetToken);
  const fromAddress =
    config.smtpFrom && !isPlaceholderValue(config.smtpFrom)
      ? config.smtpFrom
      : config.smtpUser;

  const safeName = typeof name === "string" && name.trim() ? name.trim() : "there";

  await transporter.sendMail({
    from: fromAddress,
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

  logger.info("password_reset_email_sent", {
    recipientDomain: typeof to === "string" && to.includes("@") ? to.split("@")[1] : "unknown",
  });

  return { sent: true };
}

module.exports = {
  isSmtpConfigured,
  buildResetPasswordUrl,
  sendPasswordResetEmail,
};

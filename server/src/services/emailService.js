const { Resend } = require("resend");
const { getConfig, isPlaceholderValue } = require("../config/env");
const logger = require("../utils/logger");

function isResendConfigured(config = getConfig()) {
  return (
    Boolean(config.resendApiKey) &&
    Boolean(config.resendFromEmail) &&
    !isPlaceholderValue(config.resendApiKey) &&
    !isPlaceholderValue(config.resendFromEmail)
  );
}

function buildResetPasswordUrl(rawToken, email) {
  const { frontendUrl } = getConfig();
  return `${frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(email || "")}`;
}

async function sendPasswordResetEmail({ to, name, resetToken }) {
  const config = getConfig();

  if (!isResendConfigured(config)) {
    return { sent: false, reason: "RESEND_NOT_CONFIGURED" };
  }

  const resend = new Resend(config.resendApiKey);
  const resetUrl = buildResetPasswordUrl(resetToken, to);
  const safeName =
    typeof name === "string" && name.trim() ? name.trim() : "there";
  const htmlName = safeName.replace(/[<>&"]/g, "");

  const { data, error } = await resend.emails.send({
    from: config.resendFromEmail,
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
      `<p>Hi ${htmlName},</p>`,
      "<p>We received a request to reset your <strong>AI Mock Interview</strong> account password.</p>",
      `<p><a href="${resetUrl}">Reset Password</a> (valid for 30 minutes)</p>`,
      `<p>If the button does not work, copy and paste this URL into your browser:<br /><code>${resetUrl}</code></p>`,
      "<p>If you did not request a password reset, you can safely ignore this email.</p>",
    ].join("\n"),
  });

  if (error) {
    logger.error("password_reset_email_provider_failed", {
      errorName: error.name || "ResendError",
      statusCode: error.statusCode || null,
      message: error.message || "Resend email delivery failed",
    });

    throw new Error(error.message || "Resend failed to send password reset email");
  }

  logger.info("password_reset_email_sent", {
    recipientDomain:
      typeof to === "string" && to.includes("@")
        ? to.split("@")[1]
        : "unknown",
    emailId: data?.id || null,
  });

  return { sent: true, id: data?.id || null };
}

module.exports = {
  isResendConfigured,
  buildResetPasswordUrl,
  sendPasswordResetEmail,
};

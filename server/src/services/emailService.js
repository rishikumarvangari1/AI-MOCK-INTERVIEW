const nodemailer = require("nodemailer");
const { getConfig, isPlaceholderValue } = require("../config/env");
const logger = require("../utils/logger");

function isAppsScriptConfigured(config = getConfig()) {
  return Boolean(config.emailApiUrl && config.emailApiSecret);
}
function isSmtpConfigured(config = getConfig()) {
  const smtpConfigured =
    Boolean(config.smtpHost) &&
    Boolean(config.smtpUser) &&
    Boolean(config.smtpPassword) &&
    !isPlaceholderValue(config.smtpHost) &&
    !isPlaceholderValue(config.smtpUser) &&
    !isPlaceholderValue(config.smtpPassword);

  return isAppsScriptConfigured(config) || smtpConfigured;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveFrontendBaseUrl(frontendUrlOverride) {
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

  return frontendUrl;
}

function buildResetPasswordUrl(rawToken, frontendUrlOverride) {
  const frontendUrl = resolveFrontendBaseUrl(frontendUrlOverride);
  return `${frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
}

function buildResetPasswordPageUrl(email, frontendUrlOverride) {
  const frontendUrl = resolveFrontendBaseUrl(frontendUrlOverride);
  return `${frontendUrl}/reset-password?email=${encodeURIComponent(String(email || "").trim())}`;
}

function buildSiteEmailHtml({
  title,
  preheader,
  badgeText = "Security",
  greeting,
  intro,
  otpCode,
  otpCaption = "Expires in 15 minutes • Single-use code",
  ctaLabel,
  ctaUrl,
  secondaryNote,
}) {
  const safeTitle = escapeHtml(title);
  const safePreheader = escapeHtml(preheader || title);
  const safeBadge = escapeHtml(badgeText);
  const safeGreeting = escapeHtml(greeting);
  const safeIntro = escapeHtml(intro);
  const safeOtp = otpCode ? escapeHtml(otpCode) : "";
  const safeOtpCaption = escapeHtml(otpCaption);
  const safeCtaLabel = ctaLabel ? escapeHtml(ctaLabel) : "";
  const safeCtaUrl = ctaUrl ? escapeHtml(ctaUrl) : "";
  const safeSecondaryNote = secondaryNote ? escapeHtml(secondaryNote) : "";

  const otpSection = safeOtp
    ? `
      <tr>
        <td style="padding: 8px 32px 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #EEF4FF; border: 1px solid #C7D2FE; border-radius: 14px;">
            <tr>
              <td align="center" style="padding: 22px 16px;">
                <div style="font-size: 11px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; color: #4F46E5; margin-bottom: 10px;">
                  Verification Code
                </div>
                <div style="font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #172554; line-height: 1.2;">
                  ${safeOtp}
                </div>
                <div style="font-size: 12px; color: #64748B; margin-top: 10px;">
                  ${safeOtpCaption}
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const ctaSection =
    safeCtaLabel && safeCtaUrl
      ? `
      <tr>
        <td align="center" style="padding: 4px 32px 24px;">
          <a href="${safeCtaUrl}" style="display: inline-block; background: linear-gradient(135deg, #2563EB 0%, #6366F1 60%, #7554E8 100%); background-color: #4F46E5; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 13px 28px; border-radius: 10px; box-shadow: 0 6px 16px rgba(79, 70, 229, 0.25);">
            ${safeCtaLabel}
          </a>
        </td>
      </tr>`
      : "";

  const secondarySection = safeSecondaryNote
    ? `
      <tr>
        <td style="padding: 0 32px 24px;">
          <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #64748B;">
            ${safeSecondaryNote}
          </p>
        </td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F5F7FC; font-family: 'Inter', 'Segoe UI', Roboto, Arial, sans-serif; color: #182238;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${safePreheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #F5F7FC; padding: 36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 540px; background-color: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 18px; overflow: hidden; box-shadow: 0 12px 32px rgba(23, 37, 84, 0.07);">
          <tr>
            <td style="height: 4px; background: linear-gradient(90deg, #2563EB 0%, #6366F1 55%, #7554E8 100%); background-color: #6366F1;"></td>
          </tr>
          <tr>
            <td style="padding: 26px 32px 18px; border-bottom: 1px solid #F1F5F9;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="middle">
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center" valign="middle" style="width: 38px; height: 38px; border-radius: 11px; background: linear-gradient(135deg, #2563EB, #6366F1); background-color: #4F46E5; color: #FFFFFF; font-size: 14px; font-weight: 800; letter-spacing: -0.5px;">
                          AI
                        </td>
                        <td valign="middle" style="padding-left: 12px;">
                          <div style="font-size: 16px; font-weight: 800; color: #172554; letter-spacing: -0.3px;">AI Mock Interview</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; background-color: #EEF4FF; color: #4F46E5; border: 1px solid #C7D2FE; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px;">
                      ${safeBadge}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 28px 32px 16px;">
              <h1 style="margin: 0 0 12px; font-size: 21px; font-weight: 800; color: #172554; letter-spacing: -0.4px;">
                ${safeTitle}
              </h1>
              <p style="margin: 0 0 10px; font-size: 14px; line-height: 1.65; color: #334155;">
                ${safeGreeting}
              </p>
              <p style="margin: 0; font-size: 14px; line-height: 1.65; color: #475569;">
                ${safeIntro}
              </p>
            </td>
          </tr>
          ${otpSection}
          ${ctaSection}
          ${secondarySection}
          <tr>
            <td style="padding: 18px 32px; background-color: #F8FAFC; border-top: 1px solid #F1F5F9; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #64748B; line-height: 1.5;">
                AI Mock Interview &bull; Automated security message. Never share your OTP with anyone.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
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

async function sendEmailViaAppsScript(config, mail) {
  const response = await fetch(config.emailApiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret: config.emailApiSecret,
      to: mail.to,
      subject: mail.subject,
      textBody: mail.text || "",
      htmlBody: mail.html || "",
    }),
    signal: AbortSignal.timeout(25000),
  });

  const rawBody = await response.text();
  let result = null;
  try {
    result = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    result = null;
  }

  if (!response.ok || result?.success !== true) {
    throw new Error(
      `Google Apps Script email service rejected the request (status ${response.status}).`
    );
  }

  return { accepted: [mail.to] };
}

async function sendEmailMessage(config, mail) {
  if (isAppsScriptConfigured(config)) {
    return sendEmailViaAppsScript(config, mail);
  }

  return sendWithSmtpFallback(config, mail);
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

async function sendPasswordResetEmail({ to, name, otp, resetToken, frontendUrl }) {
  const config = getConfig();

  if (!isSmtpConfigured(config)) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const safeName = typeof name === "string" && name.trim() ? name.trim() : "there";
  const hasOtp = typeof otp === "string" && otp.trim().length > 0;
  const resetUrl = hasOtp ? "" : buildResetPasswordUrl(resetToken, frontendUrl);

  const subject = hasOtp
    ? "Your AI Mock Interview password reset OTP"
    : "Reset your AI Mock Interview password";

  const text = hasOtp
    ? [
        `Hi ${safeName},`,
        "",
        "Use the 6-digit OTP below to reset your AI Mock Interview password:",
        "",
        `OTP: ${otp.trim()}`,
        "",
        "This code expires in 15 minutes.",
        "",
        "If you did not request a password reset, you can safely ignore this email.",
      ].join("\n")
    : [
        `Hi ${safeName},`,
        "",
        "We received a request to reset your AI Mock Interview password.",
        "Use the link below within 30 minutes to choose a new password:",
        "",
        resetUrl,
        "",
        "If you did not request a password reset, you can safely ignore this email.",
      ].join("\n");

  const html = hasOtp
    ? buildSiteEmailHtml({
        title: "Reset Your Password",
        preheader: `Your AI Mock Interview OTP is ${otp.trim()}`,
        badgeText: "Password OTP",
        greeting: `Hi ${safeName},`,
        intro:
          "Enter the 6-digit OTP below on the password reset page to choose a new password.",
        otpCode: otp.trim(),
        otpCaption: "Expires in 15 minutes • Single-use verification code",
        secondaryNote:
          "If you did not request a password reset, no action is needed and your account remains secure.",
      })
    : buildSiteEmailHtml({
        title: "Reset Your Password",
        preheader: "Reset your AI Mock Interview password",
        badgeText: "Password Reset",
        greeting: `Hi ${safeName},`,
        intro:
          "We received a request to reset your AI Mock Interview password. Use the button below within 30 minutes to choose a new password.",
        ctaLabel: "Reset Password",
        ctaUrl: resetUrl,
        secondaryNote:
          "If you did not request a password reset, you can safely ignore this email.",
      });

  const info = await sendEmailMessage(config, {
    from: getFromAddress(config),
    to,
    subject,
    text,
    html,
  });

  if (!isRecipientAccepted(info, to)) {
    throw new Error("SMTP server did not accept the password reset recipient.");
  }

  logger.info("password_reset_email_sent", {
    recipientDomain: typeof to === "string" && to.includes("@") ? to.split("@")[1] : "unknown",
    mode: hasOtp ? "otp" : "token",
  });

  return { sent: true };
}

async function sendPasswordResetConfirmationEmail({ to, name }) {
  const config = getConfig();
  if (!isSmtpConfigured(config)) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const safeName = typeof name === "string" && name.trim() ? name.trim() : "there";
  const loginUrl = `${resolveFrontendBaseUrl()}/login`;

  const info = await sendEmailMessage(config, {
    from: getFromAddress(config),
    to,
    subject: "Your AI Mock Interview password was updated",
    text: [
      `Hi ${safeName},`,
      "",
      "Your AI Mock Interview password was successfully updated.",
      "If you did not make this change, please reset your password immediately.",
    ].join("\n"),
    html: buildSiteEmailHtml({
      title: "Password Updated",
      preheader: "Your AI Mock Interview password was updated",
      badgeText: "Account Security",
      greeting: `Hi ${safeName},`,
      intro:
        "This is a confirmation that your AI Mock Interview password was successfully changed.",
      ctaLabel: "Sign In to Your Account",
      ctaUrl: loginUrl,
      secondaryNote:
        "If you did not make this change, please reset your password immediately.",
    }),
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
  buildResetPasswordPageUrl,
  buildSiteEmailHtml,
  sendPasswordResetEmail,
  sendPasswordResetConfirmationEmail,
};

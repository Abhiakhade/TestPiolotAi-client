import express from "express";
import nodemailer from "nodemailer";
import { z } from "zod";

const router = express.Router();

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitStore = new Map();

const CATEGORY_STYLES = {
  "Bug Report": { bg: "#fee2e2", text: "#991b1b", border: "#fecaca" },
  "Feature Request": { bg: "#e0e7ff", text: "#3730a3", border: "#c7d2fe" },
  "UI / UX": { bg: "#fef9c3", text: "#854d0e", border: "#fde047" },
  "General Feedback": { bg: "#f3e8ff", text: "#6b21a8", border: "#e9d5ff" },
};

const feedbackSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),
  category: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .optional()
    .default("General Feedback"),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5.")
    .optional()
    .default(5),
  message: z
    .string()
    .trim()
    .min(10, "Please include at least 10 characters in your feedback.")
    .max(2000, "Feedback message must be 2000 characters or fewer."),
  website: z.string().optional().default(""),
});

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value) {
  return String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { windowStart: now, count: 1 });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  entry.count += 1;
  return false;
}

function createEmailTransporter({
  smtpHost,
  smtpPort,
  smtpSecure,
  smtpUser,
  smtpPass,
}) {
  return nodemailer.createTransport({
    host: smtpHost || "smtp.gmail.com",
    port: smtpPort,
    secure: smtpSecure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

router.post("/", async (req, res) => {
  const clientIp =
    req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ||
    req.ip ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      message:
        "Too many feedback submissions. Please try again in a few minutes.",
    });
  }

  const parsed = feedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: parsed.error.issues[0]?.message || "Invalid feedback input.",
    });
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return res.status(200).json({ message: "Feedback sent successfully" });
  }

  const toEmail = process.env.FEEDBACK_TO_EMAIL?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const smtpSecure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : smtpPort === 465;

  if (!toEmail || !smtpUser || !smtpPass) {
    return res.status(503).json({
      message: "Feedback email service is not configured on the server yet.",
    });
  }

  const name = sanitizeHeaderValue(parsed.data.name);
  const email = sanitizeHeaderValue(parsed.data.email);
  const category = sanitizeHeaderValue(parsed.data.category);
  const rating = parsed.data.rating;
  const message = parsed.data.message;

  const submittedAt = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const filledStars = "★".repeat(rating);
  const emptyStars = "☆".repeat(5 - rating);
  const badge =
    CATEGORY_STYLES[category] || CATEGORY_STYLES["General Feedback"];

  try {
    const transporter = createEmailTransporter({
      smtpHost,
      smtpPort,
      smtpSecure,
      smtpUser,
      smtpPass,
    });

    await transporter.verify();

    const subject = `[TestPilot AI] ${category} • ${rating}/5 from ${name}`;
    const textBody = [
      "TestPilot AI — New Feedback",
      "----------------------------------------",
      `Name:      ${name}`,
      `Email:     ${email || "Not provided"}`,
      `Category:  ${category}`,
      `Rating:    ${rating}/5 (${filledStars}${emptyStars})`,
      `Received:  ${submittedAt} IST`,
      "",
      "Message:",
      message,
      "----------------------------------------",
    ].join("\n");

    const replyButtonRow = email
      ? `
            <tr>
              <td style="padding: 0 24px 24px;">
                <a href="mailto:${escapeHtml(email)}?subject=${encodeURIComponent(
                  `Re: Your ${category} on TestPilot AI`,
                )}" style="display: inline-block; padding: 10px 20px; border-radius: 10px; background-color: #5b21b6; color: #ffffff; font-size: 13px; font-weight: 600; text-decoration: none;">
                  Reply to ${escapeHtml(name)}
                </a>
              </td>
            </tr>`
      : "";

    const emailCell = email
      ? `<a href="mailto:${escapeHtml(email)}" style="color: #5b21b6; text-decoration: none; font-weight: 500;">${escapeHtml(email)}</a>`
      : `<span style="color: #94a3b8; font-style: italic;">Not provided</span>`;

    const htmlBody = `
      <!DOCTYPE html>
      <html>
        <body style="margin: 0; padding: 24px 12px; background-color: #f4f2ff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #1e1b4b;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2dcf8; box-shadow: 0 8px 24px rgba(49, 46, 129, 0.08);">
            <tr>
              <td style="padding: 20px 24px; background: linear-gradient(135deg, #4c1d95 0%, #312e81 100%);">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                  <tr>
                    <td>
                      <div style="font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #fef08a; margin-bottom: 4px;">
                        TestPilot AI
                      </div>
                      <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff;">
                        New Feedback Received
                      </h1>
                    </td>
                    <td align="right" valign="middle">
                      <span style="display: inline-block; padding: 5px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; background-color: ${badge.bg}; color: ${badge.text}; border: 1px solid ${badge.border};">
                        ${escapeHtml(category)}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 20px 24px 12px;">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; background-color: #faf8ff; border: 1px solid #ebe6fa; border-radius: 12px;">
                  <tr>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #ebe6fa; width: 32%; font-size: 12px; font-weight: 600; color: #64748b;">
                      Name
                    </td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #ebe6fa; font-size: 14px; font-weight: 600; color: #1e1b4b;">
                      ${escapeHtml(name)}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #ebe6fa; font-size: 12px; font-weight: 600; color: #64748b;">
                      User Email
                    </td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #ebe6fa; font-size: 14px; color: #1e1b4b;">
                      ${emailCell}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #ebe6fa; font-size: 12px; font-weight: 600; color: #64748b;">
                      Rating
                    </td>
                    <td style="padding: 12px 16px; border-bottom: 1px solid #ebe6fa; font-size: 14px;">
                      <span style="color: #f59e0b; font-size: 16px; letter-spacing: 2px;">${filledStars}</span><span style="color: #cbd5e1; font-size: 16px; letter-spacing: 2px;">${emptyStars}</span>
                      <span style="margin-left: 8px; font-size: 13px; font-weight: 700; color: #312e81;">${escapeHtml(rating)} / 5</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 16px; font-size: 12px; font-weight: 600; color: #64748b;">
                      Submitted
                    </td>
                    <td style="padding: 12px 16px; font-size: 13px; color: #475569;">
                      ${escapeHtml(submittedAt)} IST
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 24px 20px;">
                <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6d28d9; margin-bottom: 8px;">
                  Message
                </div>
                <div style="padding: 14px 16px; border-radius: 12px; background-color: #fefce8; border: 1px solid #fde047; font-size: 14px; line-height: 1.6; color: #1e1b4b; white-space: pre-wrap;">${escapeHtml(message)}</div>
              </td>
            </tr>
            ${replyButtonRow}
            <tr>
              <td style="padding: 14px 24px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center;">
                Sent privately via TestPilot AI Feedback Form.
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"TestPilot AI Feedback" <${smtpUser}>`,
      to: toEmail,
      ...(email ? { replyTo: email } : {}),
      subject,
      text: textBody,
      html: htmlBody,
    });

    return res.status(200).json({ message: "Feedback sent successfully" });
  } catch (err) {
    console.error("[Feedback Email Error]:", {
      code: err?.code,
      command: err?.command,
      responseCode: err?.responseCode,
      message: err?.message,
    });

    const isAuthError =
      err?.code === "EAUTH" ||
      err?.responseCode === 535 ||
      /invalid login|username and password not accepted/i.test(
        err?.message || "",
      );

    if (isAuthError) {
      return res.status(502).json({
        message:
          "Email authentication failed on the server. Verify the SMTP credentials or Google App Password.",
      });
    }

    return res.status(500).json({
      message: "Failed to deliver feedback. Please try again later.",
    });
  }
});

export default router;

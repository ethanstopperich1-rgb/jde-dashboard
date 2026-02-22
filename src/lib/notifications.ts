// ============================================================
// Notification Helpers — Slack + Email Alerts
// ============================================================

import { sendEmail } from "./google/gmail";

/**
 * Send a Slack webhook notification.
 */
export async function sendSlackNotification(message: string): Promise<void> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn("SLACK_WEBHOOK_URL not set, skipping Slack notification");
    return;
  }

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message }),
    });
  } catch (error) {
    console.error("Failed to send Slack notification:", error);
  }
}

/**
 * Send an internal email alert to the team.
 */
export async function sendInternalAlert(
  subject: string,
  body: string
): Promise<void> {
  const teamEmail = process.env.GMAIL_USER_EMAIL;
  if (!teamEmail) {
    console.warn("GMAIL_USER_EMAIL not set, skipping email alert");
    return;
  }

  try {
    await sendEmail(
      teamEmail,
      `[JDE Alert] ${subject}`,
      `<div style="font-family: sans-serif; padding: 20px;">
        <h2 style="color: #dc2626;">JDE Campaign Alert</h2>
        <p>${body}</p>
        <hr style="border: 1px solid #e5e7eb; margin: 16px 0;" />
        <p style="color: #6b7280; font-size: 12px;">
          This is an automated alert from the JDE Direct Mail Orchestrator.
        </p>
      </div>`
    );
  } catch (error) {
    console.error("Failed to send email alert:", error);
  }
}

/**
 * Send both Slack and email notifications (for critical alerts).
 */
export async function sendCriticalAlert(
  subject: string,
  details: string
): Promise<void> {
  await Promise.allSettled([
    sendSlackNotification(`*${subject}*\n${details}`),
    sendInternalAlert(subject, details),
  ]);
}

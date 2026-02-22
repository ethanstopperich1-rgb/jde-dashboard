// ============================================================
// Gmail API v1 — Send, Read, Watch
// ============================================================

import { getGmailClient } from "./auth";
import type { ParsedEmail, EmailAttachment } from "../types";

const gmail = () => getGmailClient();
const userId = "me";

/**
 * Send an email via Gmail API.
 */
export async function sendEmail(
  to: string,
  subject: string,
  body: string,
  attachments?: { filename: string; mimeType: string; data: string }[]
): Promise<string> {
  let raw: string;

  if (attachments && attachments.length > 0) {
    // Build multipart MIME message
    const boundary = `boundary_${Date.now()}`;
    const parts = [
      `Content-Type: text/html; charset="UTF-8"`,
      `MIME-Version: 1.0`,
      `Content-Transfer-Encoding: 7bit`,
      ``,
      body,
    ].join("\n");

    const attachmentParts = attachments.map(
      (att) =>
        [
          `--${boundary}`,
          `Content-Type: ${att.mimeType}; name="${att.filename}"`,
          `Content-Disposition: attachment; filename="${att.filename}"`,
          `Content-Transfer-Encoding: base64`,
          ``,
          att.data,
        ].join("\n")
    );

    const message = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      parts,
      ...attachmentParts,
      `--${boundary}--`,
    ].join("\n");

    raw = Buffer.from(message).toString("base64url");
  } else {
    // Simple HTML email
    const message = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset="UTF-8"`,
      ``,
      body,
    ].join("\n");

    raw = Buffer.from(message).toString("base64url");
  }

  const res = await gmail().users.messages.send({
    userId,
    requestBody: { raw },
  });

  return res.data.id!;
}

/**
 * Set up Gmail Pub/Sub push notifications.
 * Must be called periodically (watch expires after 7 days).
 */
export async function watchInbox(topicName: string): Promise<{ historyId: string; expiration: string }> {
  const res = await gmail().users.watch({
    userId,
    requestBody: {
      topicName,
      labelIds: ["INBOX"],
    },
  });

  return {
    historyId: String(res.data.historyId),
    expiration: String(res.data.expiration),
  };
}

/**
 * Fetch a full email message by ID, including attachments.
 */
export async function getEmail(messageId: string): Promise<ParsedEmail> {
  const res = await gmail().users.messages.get({
    userId,
    id: messageId,
    format: "full",
  });

  const headers = res.data.payload?.headers || [];
  const getHeader = (name: string) =>
    headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

  const attachments: EmailAttachment[] = [];
  const parts = res.data.payload?.parts || [];

  // Extract body
  let body = "";
  function extractBody(part: typeof res.data.payload) {
    if (!part) return;
    if (part.mimeType === "text/html" && part.body?.data) {
      body = Buffer.from(part.body.data, "base64url").toString("utf-8");
    } else if (part.mimeType === "text/plain" && part.body?.data && !body) {
      body = Buffer.from(part.body.data, "base64url").toString("utf-8");
    }
    if (part.parts) {
      for (const sub of part.parts) {
        extractBody(sub);
      }
    }
  }
  extractBody(res.data.payload);

  // Extract attachments
  async function extractAttachments(partsList: typeof parts) {
    for (const part of partsList) {
      if (part.filename && part.body?.attachmentId) {
        const attRes = await gmail().users.messages.attachments.get({
          userId,
          messageId,
          id: part.body.attachmentId,
        });
        attachments.push({
          filename: part.filename,
          mimeType: part.mimeType || "application/octet-stream",
          data: attRes.data.data || "",
          size: attRes.data.size || 0,
        });
      }
      if (part.parts) {
        await extractAttachments(part.parts);
      }
    }
  }
  await extractAttachments(parts);

  return {
    messageId,
    from: getHeader("From"),
    to: getHeader("To"),
    subject: getHeader("Subject"),
    body,
    date: getHeader("Date"),
    attachments,
  };
}

/**
 * Get the latest message ID from a history notification.
 */
export async function getLatestMessageFromHistory(historyId: string): Promise<string | null> {
  try {
    const res = await gmail().users.history.list({
      userId,
      startHistoryId: historyId,
      historyTypes: ["messageAdded"],
    });

    const histories = res.data.history || [];
    for (const h of histories) {
      const added = h.messagesAdded || [];
      if (added.length > 0) {
        return added[added.length - 1].message?.id || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

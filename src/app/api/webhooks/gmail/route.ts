// ============================================================
// /api/webhooks/gmail — Gmail Pub/Sub Push Notifications
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getLatestMessageFromHistory } from "@/lib/google/gmail";
import { runOrchestrator } from "@/lib/claude/orchestrator";
import { addActivityLog } from "@/lib/google/sheets";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Gmail Pub/Sub sends a base64-encoded message
    const messageData = body.message?.data;
    if (!messageData) {
      return NextResponse.json({ status: "no message data" }, { status: 200 });
    }

    // Decode the Pub/Sub message
    const decoded = JSON.parse(
      Buffer.from(messageData, "base64").toString("utf-8")
    );

    const historyId = decoded.historyId;
    const emailAddress = decoded.emailAddress;

    console.log(`[Gmail Webhook] History ID: ${historyId}, Email: ${emailAddress}`);

    // Get the latest message from the history
    const messageId = await getLatestMessageFromHistory(historyId);
    if (!messageId) {
      console.log("[Gmail Webhook] No new messages in history");
      return NextResponse.json({ status: "no new messages" }, { status: 200 });
    }

    // Log the incoming email
    await addActivityLog(
      "SYSTEM",
      "Email received",
      `New email detected (message ID: ${messageId})`,
      "system"
    );

    // Run the orchestrator to parse and act on the email
    const result = await runOrchestrator(
      `A new email has arrived. Parse the incoming email and determine what type it is:
      1. If from the mail house with an attachment → it's a PROOF. Save to the correct campaign's Proofs folder, advance to Proof Review, notify JDE rep.
      2. If from a dealer mentioning approval → it's an APPROVAL. Advance to Dealer Approved, trigger print confirmation.
      3. If from a dealer with an attachment in ad form context → it's an AD FORM. Save to Ad Forms folder, forward to mail house, advance to Submitted to Mail House.
      4. If from a dealer mentioning changes → it's a CHANGE REQUEST. Log it and notify the team for manual handling.
      5. Otherwise → save to Correspondence and log it.

      First, use parse_incoming_email to read the email, then match the sender against known campaign contacts, and take the appropriate actions.`,
      { messageId }
    );

    console.log(`[Gmail Webhook] Orchestrator response: ${result.response}`);

    return NextResponse.json({
      status: "processed",
      actionsExecuted: result.toolCallsExecuted.length,
    });
  } catch (error) {
    console.error("Gmail webhook error:", error);
    // Always return 200 to prevent Pub/Sub retries on application errors
    return NextResponse.json({ status: "error" }, { status: 200 });
  }
}

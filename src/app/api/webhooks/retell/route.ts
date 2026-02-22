// ============================================================
// /api/webhooks/retell — Retell AI Post-Call Webhooks
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { verifyRetellSignature } from "@/lib/retell/verify";
import { addActivityLog } from "@/lib/google/sheets";
import { addCallMemory } from "@/lib/mem0/client";
import type { RetellPostCallPayload } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-retell-signature");

    // Verify signature
    if (!verifyRetellSignature(rawBody, signature)) {
      console.warn("[Retell Webhook] Invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload: RetellPostCallPayload = JSON.parse(rawBody);

    console.log(`[Retell Webhook] Call ${payload.call_id} ended. Status: ${payload.call_status}`);

    // Log the voice call to the activity log
    const summary = payload.call_analysis?.call_summary || "No summary available";
    const sentiment = payload.call_analysis?.user_sentiment || "neutral";
    const durationSec = Math.round(payload.duration_ms / 1000);

    await addActivityLog(
      "VOICE",
      "Voice call completed",
      `Duration: ${durationSec}s | Sentiment: ${sentiment} | Summary: ${summary}`,
      "voice"
    );

    // Save call memory to Mem0 for persistent dealer context
    const customData = payload.call_analysis?.custom_analysis_data;
    const dealerEmail = (customData?.dealer_email as string) || "";
    const campaignId = (customData?.campaign_id as string) || "";

    if (dealerEmail && summary) {
      await addCallMemory(dealerEmail, summary, campaignId);
    }

    return NextResponse.json({ status: "received" });
  } catch (error) {
    console.error("Retell webhook error:", error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}

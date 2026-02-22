// ============================================================
// /api/voice/submit-lead-score — Retell Custom Function
// Saves lead qualification data from outbound calls
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { addActivityLog } from "@/lib/google/sheets";
import { addCallMemory } from "@/lib/mem0/client";
import { sendSlackNotification } from "@/lib/notifications";

interface LeadScoreArgs {
  dealer_name?: string;
  caller_name?: string;
  financing_readiness?: number;
  income_tier?: string;
  buyer_quality_score?: number;
  vehicle_interest?: string;
  timeline?: string;
  has_trade_in?: boolean;
  wants_appointment?: boolean;
  notes?: string;
  // Also support the LangGraph schema fields
  campaignId?: string;
  callerPhone?: string;
  financingScore?: number;
  incomeTier?: string;
  buyerQualityScore?: number;
  keyInsights?: string;
  recommendedAction?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const args: LeadScoreArgs = body.args || body;

    // Normalize field names (support both Retell custom function format and LangGraph format)
    const dealerName = args.dealer_name || args.campaignId || "Unknown";
    const callerName = args.caller_name || "Unknown";
    const callerPhone = args.callerPhone || "";
    const financingReadiness = args.financing_readiness || args.financingScore || 0;
    const incomeTier = args.income_tier || args.incomeTier || "mid";
    const buyerQualityScore = args.buyer_quality_score || args.buyerQualityScore || 0;
    const vehicleInterest = args.vehicle_interest || "";
    const timeline = args.timeline || "exploring";
    const hasTradeIn = args.has_trade_in || false;
    const wantsAppointment = args.wants_appointment || false;
    const notes = args.notes || args.keyInsights || "";
    const recommendedAction = args.recommendedAction || deriveAction(buyerQualityScore, timeline);

    // Build the lead record
    const leadRecord = {
      dealer_name: dealerName,
      caller_name: callerName,
      caller_phone: callerPhone,
      financing_readiness: financingReadiness,
      income_tier: incomeTier,
      buyer_quality_score: buyerQualityScore,
      vehicle_interest: vehicleInterest,
      timeline,
      has_trade_in: hasTradeIn,
      wants_appointment: wantsAppointment,
      recommended_action: recommendedAction,
      notes,
      timestamp: new Date().toISOString(),
    };

    // Log to activity sheet
    const scoreLabel = buyerQualityScore >= 8 ? "HOT LEAD" : buyerQualityScore >= 5 ? "Warm Lead" : "Cool Lead";
    await addActivityLog(
      "VOICE",
      `Lead Scored: ${scoreLabel} (${buyerQualityScore}/10)`,
      `Dealer: ${dealerName} | Name: ${callerName} | Tier: ${incomeTier} | Vehicle: ${vehicleInterest} | Timeline: ${timeline} | Trade-in: ${hasTradeIn ? "Yes" : "No"} | Appt: ${wantsAppointment ? "Yes" : "No"} | Action: ${recommendedAction}`,
      "voice"
    );

    // Save to Mem0 for persistent memory
    const memoryContent = `Buyer Quality: ${buyerQualityScore}/10 | Income Tier: ${incomeTier} | Financing: ${financingReadiness}/10 | Vehicle Interest: ${vehicleInterest} | Timeline: ${timeline} | Trade-in: ${hasTradeIn ? "Yes" : "No"} | Notes: ${notes}`;
    const memUserId = callerPhone || callerName || dealerName;
    await addCallMemory(memUserId, memoryContent, dealerName);

    // Alert on hot leads (score >= 8)
    if (buyerQualityScore >= 8) {
      await sendSlackNotification(
        `🔥 *HOT LEAD* — Score: ${buyerQualityScore}/10\n` +
        `Dealer: ${dealerName} | Name: ${callerName}\n` +
        `Tier: ${incomeTier.toUpperCase()} | Vehicle: ${vehicleInterest}\n` +
        `Timeline: ${timeline} | Trade-in: ${hasTradeIn ? "Yes" : "No"}\n` +
        `Action: ${recommendedAction}\n` +
        `Notes: ${notes}`
      );
    }

    const responseMessage = buyerQualityScore >= 8
      ? "Lead qualified and saved. Hot lead routed to sales team."
      : "Lead qualified and saved. Logged for follow-up.";

    return NextResponse.json({
      success: true,
      message: responseMessage,
      lead: leadRecord,
    });
  } catch (error) {
    console.error("Lead score submission error:", error);
    return NextResponse.json(
      { error: "Failed to save lead score" },
      { status: 500 }
    );
  }
}

function deriveAction(score: number, timeline: string): string {
  if (score >= 8) return "vip_escalate";
  if (score >= 6 && (timeline === "immediate" || timeline === "this_month")) return "book_test_drive";
  if (score >= 4) return "nurture_followup";
  return "low_priority";
}

// ============================================================
// /api/voice/campaign-status — Retell Custom Function
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { findCampaignByDealer } from "@/lib/google/sheets";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const dealerName = body.args?.dealer_name;

    if (!dealerName) {
      return NextResponse.json(
        "I need a dealer name to look up. Which dealership campaign would you like to check?",
        { status: 200 }
      );
    }

    const campaign = await findCampaignByDealer(dealerName);

    if (!campaign) {
      return NextResponse.json(
        `I couldn't find an active campaign for "${dealerName}". Could you double-check the dealer name?`,
        { status: 200 }
      );
    }

    const response = [
      `The ${campaign.dealerName} campaign is currently in the "${campaign.currentStage}" stage.`,
      `The event is ${campaign.daysUntilEvent} days away in ${campaign.eventLocation}.`,
      `Status: ${campaign.status}.`,
      campaign.lastAction ? `Last action: ${campaign.lastAction}.` : "",
      campaign.proofCount > 0 ? `${campaign.proofCount} proof(s) received so far.` : "",
    ]
      .filter(Boolean)
      .join(" ");

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Voice campaign-status error:", error);
    return NextResponse.json(
      "I'm having trouble looking up that campaign right now. You can check the dashboard for details.",
      { status: 200 }
    );
  }
}

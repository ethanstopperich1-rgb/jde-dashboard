// ============================================================
// /api/voice/trigger-followup — Retell Custom Function
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { findCampaignByDealer, addActivityLog } from "@/lib/google/sheets";
import { runOrchestrator } from "@/lib/claude/orchestrator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const dealerName = body.args?.dealer_name;

    if (!dealerName) {
      return NextResponse.json(
        "Which dealer should I send the follow-up to?",
        { status: 200 }
      );
    }

    const campaign = await findCampaignByDealer(dealerName);
    if (!campaign) {
      return NextResponse.json(
        `I couldn't find a campaign for "${dealerName}". Can you check the name?`,
        { status: 200 }
      );
    }

    // Trigger orchestrator to send follow-up
    const result = await runOrchestrator(
      `Send a professional follow-up email to the dealer contact for campaign ${campaign.id} (${campaign.dealerName}) at ${campaign.dealerContactEmail}. The campaign is in "${campaign.currentStage}" stage. The event is on ${campaign.eventDate} in ${campaign.eventLocation}. Be polite but convey urgency based on the timeline. Update the master sheet with the last action and log it.`,
      { campaignId: campaign.id, triggeredBy: "voice" }
    );

    await addActivityLog(
      campaign.id,
      "Follow-up triggered via voice",
      `Voice agent triggered follow-up for ${campaign.dealerName}`,
      "voice"
    );

    if (result.error) {
      return NextResponse.json(
        `I ran into an issue sending the follow-up for ${campaign.dealerName}. You may want to check the dashboard and try from there.`,
        { status: 200 }
      );
    }

    return NextResponse.json(
      `Done. I've sent a follow-up email to the ${campaign.dealerName} dealer contact about the pending ${campaign.currentStage === "Ad Form Sent" ? "ad form" : "action"}. It's been logged in the activity feed.`,
      { status: 200 }
    );
  } catch (error) {
    console.error("Voice trigger-followup error:", error);
    return NextResponse.json(
      "I'm having trouble sending that follow-up. Please try from the dashboard.",
      { status: 200 }
    );
  }
}

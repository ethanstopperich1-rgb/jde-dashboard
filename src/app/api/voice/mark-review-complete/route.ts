// ============================================================
// /api/voice/mark-review-complete — Retell Custom Function
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { findCampaignByDealer, addActivityLog } from "@/lib/google/sheets";
import { runOrchestrator } from "@/lib/claude/orchestrator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const dealerName = body.args?.dealer_name;
    const action = body.args?.action; // "approve" or "request_changes"

    if (!dealerName) {
      return NextResponse.json(
        "Which dealer's proof review should I mark as complete?",
        { status: 200 }
      );
    }

    const campaign = await findCampaignByDealer(dealerName);
    if (!campaign) {
      return NextResponse.json(
        `I couldn't find a campaign for "${dealerName}".`,
        { status: 200 }
      );
    }

    if (campaign.currentStage !== "Proof Review") {
      return NextResponse.json(
        `The ${campaign.dealerName} campaign is in "${campaign.currentStage}", not in Proof Review. I can only mark reviews complete for campaigns in the Proof Review stage.`,
        { status: 200 }
      );
    }

    if (action === "approve") {
      // Advance to Sent to Dealer
      const result = await runOrchestrator(
        `The internal proof review for campaign ${campaign.id} (${campaign.dealerName}) has been completed and APPROVED. Package the proof and send it to the dealer at ${campaign.dealerContactEmail}. Advance the GHL opportunity (${campaign.ghlOpportunityId}) to "Sent to Dealer". Update the master sheet and log all actions.`,
        { campaignId: campaign.id, triggeredBy: "voice" }
      );

      await addActivityLog(
        campaign.id,
        "Review approved via voice",
        `Voice agent approved proof review for ${campaign.dealerName}`,
        "voice"
      );

      return NextResponse.json(
        `Done. The ${campaign.dealerName} proof has been approved and sent to the dealer. The campaign is now in the "Sent to Dealer" stage.`,
        { status: 200 }
      );
    } else if (action === "request_changes") {
      await addActivityLog(
        campaign.id,
        "Changes requested via voice",
        `Voice agent marked that changes are needed for ${campaign.dealerName} proof`,
        "voice"
      );

      return NextResponse.json(
        `Noted. I've logged that changes are needed for the ${campaign.dealerName} proof. Since change requests require nuanced communication, please relay the specific changes to the mail house manually or through the dashboard.`,
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        `Should I mark the ${campaign.dealerName} proof as approved to send to the dealer, or are changes needed?`,
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("Voice mark-review-complete error:", error);
    return NextResponse.json(
      "I had trouble processing that. Please try from the dashboard.",
      { status: 200 }
    );
  }
}

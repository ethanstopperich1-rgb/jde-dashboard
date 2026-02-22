// ============================================================
// /api/retell/inbound — Retell Inbound Call Webhook (Dynamic Vars)
// Returns agent_id + dynamic variables for inbound calls
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getAllCampaigns } from "@/lib/google/sheets";
import { getDealerMemory } from "@/lib/mem0/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const callerId = body.from_number || body.call_inbound?.from_number || "";

    // Use dedicated inbound agent, fall back to generic
    const agentId =
      process.env.RETELL_INBOUND_AGENT_ID ||
      process.env.RETELL_AGENT_ID;

    // Try to match caller to a dealer campaign
    const campaigns = await getAllCampaigns();
    const activeCampaigns = campaigns.filter(
      (c) => c.currentStage !== "Print Confirmed"
    );

    // Find campaign by phone match or default to first active
    const campaign = activeCampaigns[0];
    // In production, match by phone number lookup from GHL contacts

    let memSummary = "This is their first interaction.";
    if (campaign?.dealerContactEmail) {
      memSummary = await getDealerMemory(campaign.dealerContactEmail);
    }

    return NextResponse.json({
      agent_id: agentId,
      retell_llm_dynamic_variables: {
        dealer_name: campaign?.dealerName || "Dealer",
        event_date: campaign?.eventDate || "",
        current_stage: campaign?.currentStage || "",
        days_until_event: String(campaign?.daysUntilEvent || ""),
        event_location: campaign?.eventLocation || "",
        campaign_id: campaign?.id || "",
        mem0_summary: memSummary,
        caller_number: callerId,
      },
    });
  } catch (error) {
    console.error("Retell inbound webhook error:", error);
    return NextResponse.json(
      {
        agent_id:
          process.env.RETELL_INBOUND_AGENT_ID ||
          process.env.RETELL_AGENT_ID,
      },
      { status: 200 }
    );
  }
}

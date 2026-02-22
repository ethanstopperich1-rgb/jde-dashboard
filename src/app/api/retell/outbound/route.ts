// ============================================================
// /api/retell/outbound — Initiate Outbound Call to Lead/Dealer
// Uses dedicated outbound agent with Mem0 context injection
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getCampaignById } from "@/lib/google/sheets";
import { getDealerMemory } from "@/lib/mem0/client";

export async function POST(request: NextRequest) {
  try {
    const { campaignId, toNumber, fromNumber } = await request.json();

    if (!campaignId) {
      return NextResponse.json(
        { error: "campaignId is required" },
        { status: 400 }
      );
    }

    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    // Always fetch Mem0 memory for outbound calls
    const memSummary = await getDealerMemory(campaign.dealerContactEmail);

    const agentId =
      process.env.RETELL_OUTBOUND_AGENT_ID ||
      process.env.RETELL_AGENT_ID;

    if (!agentId) {
      return NextResponse.json(
        { error: "No outbound agent configured" },
        { status: 500 }
      );
    }

    // Create outbound phone call via Retell REST API
    const callRes = await fetch("https://api.retellai.com/v2/create-phone-call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RETELL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from_number: fromNumber || undefined,
        to_number: toNumber || "",
        override_agent_id: agentId,
        retell_llm_dynamic_variables: {
          dealer_name: campaign.dealerName,
          event_date: campaign.eventDate,
          current_stage: campaign.currentStage,
          days_until_event: String(campaign.daysUntilEvent),
          event_location: campaign.eventLocation,
          campaign_id: campaign.id,
          mem0_summary: memSummary,
        },
        metadata: {
          campaign_id: campaign.id,
          dealer_name: campaign.dealerName,
          source: "jde_dashboard",
        },
      }),
    });

    if (!callRes.ok) {
      const errText = await callRes.text();
      console.error("Retell outbound call error:", callRes.status, errText);
      return NextResponse.json(
        { error: "Failed to initiate call", details: errText },
        { status: callRes.status }
      );
    }

    const callData = await callRes.json();

    return NextResponse.json({
      success: true,
      callId: callData.call_id,
      dealerName: campaign.dealerName,
      agentUsed: "outbound",
    });
  } catch (error) {
    console.error("Retell outbound error:", error);
    return NextResponse.json(
      { error: "Failed to initiate call" },
      { status: 500 }
    );
  }
}

// ============================================================
// /api/campaigns/[id] — GET/PATCH single campaign
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getCampaignById, updateCampaign } from "@/lib/google/sheets";
import { runOrchestrator } from "@/lib/claude/orchestrator";
import type { CampaignUpdate } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const campaign = await getCampaignById(id);
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }
    return NextResponse.json({ campaign });
  } catch (error) {
    console.error("GET /api/campaigns/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch campaign" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const campaign = await getCampaignById(id);
    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    // If this is a manual workflow trigger, run the orchestrator
    if (body.action) {
      let task = "";

      switch (body.action) {
        case "mark_review_complete":
          task = `The JDE representative has completed their internal proof review for campaign ${id} (${campaign.dealerName}). The proof is APPROVED. Package the proof and zip analysis and send to the dealer contact at ${campaign.dealerContactEmail}. Advance the pipeline to "Sent to Dealer". Update the sheet and log the action.`;
          break;

        case "send_followup":
          task = `Send a follow-up email to the dealer contact for campaign ${id} (${campaign.dealerName}) at ${campaign.dealerContactEmail} about the pending ad form. The dealer has not yet submitted their ad form. Be professional and include the event date ${campaign.eventDate}. Log the action.`;
          break;

        case "mark_dealer_approved":
          task = `The dealer has approved the proof for campaign ${id} (${campaign.dealerName}). Advance the pipeline to "Dealer Approved", then automatically send print confirmation to the mail house at ${campaign.mailHouseEmail}. Advance to "Print Confirmed". Save the approval record. Update the sheet and log all actions.`;
          break;

        default:
          return NextResponse.json({ error: "Unknown action" }, { status: 400 });
      }

      const result = await runOrchestrator(task, {
        campaignId: id,
        campaign: {
          dealerName: campaign.dealerName,
          dealerContactEmail: campaign.dealerContactEmail,
          mailHouseEmail: campaign.mailHouseEmail,
          currentStage: campaign.currentStage,
          ghlOpportunityId: campaign.ghlOpportunityId,
          driveFolderUrl: campaign.driveFolderUrl,
          eventDate: campaign.eventDate,
        },
      });

      return NextResponse.json({
        success: true,
        orchestratorResponse: result.response,
        actionsExecuted: result.toolCallsExecuted.length,
      });
    }

    // Otherwise, direct field update
    const updates: CampaignUpdate = {};
    const allowedFields = [
      "currentStage", "status", "proofCount", "lastAction", "notes",
      "adFormReceivedDate", "firstProofDate", "dealerApprovalDate", "printConfirmedDate",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (updates as Record<string, unknown>)[field] = body[field];
      }
    }

    await updateCampaign(campaign.sheetRow!, updates);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/campaigns/[id] error:", error);
    return NextResponse.json({ error: "Failed to update campaign" }, { status: 500 });
  }
}

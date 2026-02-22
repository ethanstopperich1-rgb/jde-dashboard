// ============================================================
// /api/campaigns — GET all campaigns, POST create new
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAllCampaigns, addCampaign, getCampaignCount } from "@/lib/google/sheets";
import { runOrchestrator } from "@/lib/claude/orchestrator";
import { generateCampaignId, calculateStatus, nowISO, daysUntilEvent } from "@/lib/utils";
import type { Campaign, PipelineStage } from "@/lib/types";

const intakeSchema = z.object({
  dealerName: z.string().min(1, "Dealer name is required"),
  dealerContactName: z.string().min(1, "Contact name is required"),
  dealerContactEmail: z.string().email("Valid email required"),
  eventStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  eventLocation: z.string().min(1, "Event location is required"),
  mailHouseEmail: z.string().email("Valid email required"),
  notes: z.string().optional().default(""),
});

export async function GET() {
  try {
    const campaigns = await getAllCampaigns();
    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error("GET /api/campaigns error:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaigns" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = intakeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Generate campaign ID
    const count = await getCampaignCount();
    const campaignId = generateCampaignId(count);

    // Create the campaign record in the sheet
    const initialStage: PipelineStage = "Ad Form Sent";
    const campaign: Campaign = {
      id: campaignId,
      dealerName: data.dealerName,
      dealerContactName: data.dealerContactName,
      dealerContactEmail: data.dealerContactEmail,
      eventDate: data.eventStartDate,
      eventLocation: data.eventLocation,
      mailHouseEmail: data.mailHouseEmail,
      currentStage: initialStage,
      daysUntilEvent: daysUntilEvent(data.eventStartDate),
      status: calculateStatus(initialStage, data.eventStartDate),
      driveFolderUrl: "",
      ghlOpportunityId: "",
      ghlLink: "",
      proofCount: 0,
      lastAction: "Campaign created",
      lastActionDate: nowISO(),
      createdDate: nowISO(),
      notes: data.notes || "",
      adFormReceivedDate: "",
      firstProofDate: "",
      dealerApprovalDate: "",
      printConfirmedDate: "",
    };

    await addCampaign(campaign);

    // Trigger the Claude orchestrator to run the full kickoff workflow
    const orchestratorResult = await runOrchestrator(
      `Execute Campaign Kickoff (Workflow 1) for a new campaign. Create Drive folders, create GHL opportunity, send Campaign Detail Form to the mail house, send Ad Form to the dealer, create calendar milestones, and log all actions.`,
      {
        campaignId,
        dealerName: data.dealerName,
        dealerContactName: data.dealerContactName,
        dealerContactEmail: data.dealerContactEmail,
        eventDate: data.eventStartDate,
        eventLocation: data.eventLocation,
        mailHouseEmail: data.mailHouseEmail,
        notes: data.notes,
      }
    );

    return NextResponse.json({
      success: true,
      campaignId,
      orchestratorResponse: orchestratorResult.response,
      actionsExecuted: orchestratorResult.toolCallsExecuted.length,
    });
  } catch (error) {
    console.error("POST /api/campaigns error:", error);
    return NextResponse.json(
      { error: "Failed to create campaign" },
      { status: 500 }
    );
  }
}

// ============================================================
// /api/cron/follow-up-check — Check for stalled follow-ups
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getAllCampaigns } from "@/lib/google/sheets";
import { runOrchestrator } from "@/lib/claude/orchestrator";
import { isFollowUpOverdue } from "@/lib/utils";
import { addActivityLog } from "@/lib/google/sheets";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const campaigns = await getAllCampaigns();

    // Find campaigns in "Ad Form Sent" where follow-up is overdue (48+ hours)
    const needsFollowUp = campaigns.filter(
      (c) =>
        c.currentStage === "Ad Form Sent" &&
        isFollowUpOverdue(c.lastActionDate)
    );

    if (needsFollowUp.length === 0) {
      return NextResponse.json({
        status: "ok",
        message: "No follow-ups needed",
      });
    }

    const results = [];

    for (const campaign of needsFollowUp) {
      try {
        await runOrchestrator(
          `Send an automated follow-up email to ${campaign.dealerContactEmail} for campaign ${campaign.id} (${campaign.dealerName}). They have not yet submitted their ad form. The event is on ${campaign.eventDate} in ${campaign.eventLocation} (${campaign.daysUntilEvent} days away). Be professional but convey urgency. Update the master sheet with this follow-up as the last action. Log it to the activity log.`,
          { campaignId: campaign.id, triggeredBy: "cron" }
        );

        results.push({
          campaignId: campaign.id,
          dealerName: campaign.dealerName,
          status: "follow-up sent",
        });
      } catch (error) {
        console.error(`Follow-up failed for ${campaign.id}:`, error);
        await addActivityLog(
          campaign.id,
          "Follow-up failed",
          `Automated follow-up failed: ${error instanceof Error ? error.message : "Unknown error"}`,
          "cron"
        );
        results.push({
          campaignId: campaign.id,
          dealerName: campaign.dealerName,
          status: "failed",
        });
      }
    }

    return NextResponse.json({
      status: "ok",
      followUpsSent: results.filter((r) => r.status === "follow-up sent").length,
      results,
    });
  } catch (error) {
    console.error("Follow-up check cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}

// ============================================================
// /api/cron/campaign-kickoff — Daily check for campaigns 4 weeks out
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { getAllCampaigns } from "@/lib/google/sheets";
import { addActivityLog } from "@/lib/google/sheets";
import { daysUntilEvent } from "@/lib/utils";
import { TIMELINE } from "@/lib/constants";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const campaigns = await getAllCampaigns();

    // Find campaigns whose event date is approximately 28 days from now
    // and that are still in an early stage (haven't been kicked off yet)
    const needsKickoff = campaigns.filter((c) => {
      const days = daysUntilEvent(c.eventDate);
      // Within 1 day of the 28-day mark and still pending
      return (
        days >= TIMELINE.KICKOFF_DAYS_BEFORE - 1 &&
        days <= TIMELINE.KICKOFF_DAYS_BEFORE + 1 &&
        c.currentStage === "Ad Form Sent" &&
        !c.lastAction.includes("Campaign kickoff")
      );
    });

    if (needsKickoff.length === 0) {
      return NextResponse.json({
        status: "ok",
        message: "No campaigns need kickoff today",
      });
    }

    // Log what we found
    for (const campaign of needsKickoff) {
      await addActivityLog(
        campaign.id,
        "Cron: Kickoff check",
        `Campaign ${campaign.dealerName} is ${daysUntilEvent(campaign.eventDate)} days from event — kickoff window`,
        "cron"
      );
    }

    return NextResponse.json({
      status: "ok",
      campaignsFound: needsKickoff.length,
      campaigns: needsKickoff.map((c) => ({
        id: c.id,
        dealerName: c.dealerName,
        eventDate: c.eventDate,
        daysOut: daysUntilEvent(c.eventDate),
      })),
    });
  } catch (error) {
    console.error("Campaign kickoff cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}

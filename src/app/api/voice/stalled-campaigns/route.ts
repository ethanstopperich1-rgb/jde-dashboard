// ============================================================
// /api/voice/stalled-campaigns — Retell Custom Function
// ============================================================

import { NextResponse } from "next/server";
import { getAllCampaigns } from "@/lib/google/sheets";

export async function POST() {
  try {
    const campaigns = await getAllCampaigns();
    const stalled = campaigns.filter(
      (c) => c.status === "At Risk" || c.status === "Delayed"
    );

    if (stalled.length === 0) {
      return NextResponse.json(
        "Great news — all campaigns are currently on track. No stalled or at-risk campaigns.",
        { status: 200 }
      );
    }

    const lines = stalled.map((c) => {
      const label = c.status === "Delayed" ? "DELAYED" : "at risk";
      return `${c.dealerName} is ${label}, in "${c.currentStage}" with ${c.daysUntilEvent} days until the event`;
    });

    const response = `There are ${stalled.length} campaign(s) needing attention. ${lines.join(". ")}.`;

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Voice stalled-campaigns error:", error);
    return NextResponse.json(
      "I'm having trouble checking for stalled campaigns. Please try the dashboard.",
      { status: 200 }
    );
  }
}

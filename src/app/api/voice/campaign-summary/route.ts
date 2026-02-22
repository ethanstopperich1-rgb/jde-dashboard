// ============================================================
// /api/voice/campaign-summary — Retell Custom Function
// ============================================================

import { NextResponse } from "next/server";
import { getAllCampaigns } from "@/lib/google/sheets";
import { PIPELINE_STAGES } from "@/lib/constants";

export async function POST() {
  try {
    const campaigns = await getAllCampaigns();

    // Filter to active campaigns (not Print Confirmed)
    const active = campaigns.filter((c) => c.currentStage !== "Print Confirmed");
    const completed = campaigns.filter((c) => c.currentStage === "Print Confirmed");

    // Count by status
    const onTrack = active.filter((c) => c.status === "On Track").length;
    const atRisk = active.filter((c) => c.status === "At Risk").length;
    const delayed = active.filter((c) => c.status === "Delayed").length;

    // Count by stage
    const byStage = PIPELINE_STAGES.map((stage) => ({
      stage,
      count: active.filter((c) => c.currentStage === stage).length,
    })).filter((s) => s.count > 0);

    const stageBreakdown = byStage
      .map((s) => `${s.count} in ${s.stage}`)
      .join(", ");

    const parts = [
      `You have ${active.length} active campaign${active.length !== 1 ? "s" : ""} and ${completed.length} completed.`,
      `${onTrack} on track, ${atRisk} at risk, ${delayed} delayed.`,
      stageBreakdown ? `Breakdown: ${stageBreakdown}.` : "",
    ].filter(Boolean);

    return NextResponse.json(parts.join(" "), { status: 200 });
  } catch (error) {
    console.error("Voice campaign-summary error:", error);
    return NextResponse.json(
      "I'm having trouble getting the campaign summary right now. Check the dashboard for current stats.",
      { status: 200 }
    );
  }
}

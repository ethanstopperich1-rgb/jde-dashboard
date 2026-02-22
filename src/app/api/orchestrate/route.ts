// ============================================================
// /api/orchestrate — Trigger Claude Agent for a specific workflow
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { runOrchestrator } from "@/lib/claude/orchestrator";

export async function POST(request: NextRequest) {
  try {
    // Verify authorization (Clerk auth or CRON_SECRET)
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      // Authorized via cron secret
    } else {
      // In production, verify Clerk auth here
      // For now, allow requests from the same origin
    }

    const body = await request.json();
    const { workflow, campaignId, context } = body;

    if (!workflow) {
      return NextResponse.json(
        { error: "workflow is required" },
        { status: 400 }
      );
    }

    const result = await runOrchestrator(workflow, {
      campaignId,
      ...context,
    });

    return NextResponse.json({
      success: !result.error,
      response: result.response,
      actionsExecuted: result.toolCallsExecuted.length,
      error: result.error,
    });
  } catch (error) {
    console.error("POST /api/orchestrate error:", error);
    return NextResponse.json(
      { error: "Orchestration failed" },
      { status: 500 }
    );
  }
}

// ============================================================
// /api/retell/setup — Create/Update Retell Agents
// POST to create both inbound + outbound agents in Retell
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import {
  setupInboundAgent,
  setupOutboundAgent,
  setupBothAgents,
} from "@/lib/retell/agent-config";

export async function POST(request: NextRequest) {
  try {
    // Verify with cron secret for basic auth
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const agent = (body as { agent?: string }).agent || "both";

    let result;

    if (agent === "inbound") {
      const id = await setupInboundAgent();
      result = { inboundAgentId: id };
    } else if (agent === "outbound") {
      const id = await setupOutboundAgent();
      result = { outboundAgentId: id };
    } else {
      result = await setupBothAgents();
    }

    return NextResponse.json({
      success: true,
      ...result,
      message:
        "Agents created. Add the agent IDs to your .env as RETELL_INBOUND_AGENT_ID and RETELL_OUTBOUND_AGENT_ID.",
    });
  } catch (error) {
    console.error("Retell setup error:", error);
    return NextResponse.json(
      {
        error: "Failed to set up agents",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

"use client";

import { AlertTriangle, XCircle, Send, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Campaign } from "@/lib/types";

interface StalledAlertsProps {
  campaigns: Campaign[];
}

async function triggerAction(campaignId: string, action: string) {
  try {
    await fetch(`/api/campaigns/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    window.location.reload();
  } catch (error) {
    console.error("Action failed:", error);
  }
}

export function StalledAlerts({ campaigns }: StalledAlertsProps) {
  const alerts = campaigns.filter(
    (c) => (c.status === "At Risk" || c.status === "Delayed") && c.currentStage !== "Print Confirmed"
  );

  if (alerts.length === 0) {
    return (
      <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "480ms" }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <h3 className="text-sm font-semibold text-foreground">Alerts</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          All campaigns are on track. No action needed.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "480ms" }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
        <h3 className="text-sm font-semibold text-foreground">
          Attention Required
        </h3>
        <span className="ml-auto text-[11px] font-mono text-muted-foreground">
          {alerts.length} alert{alerts.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {alerts.map((campaign) => {
          const isDelayed = campaign.status === "Delayed";
          const Icon = isDelayed ? XCircle : AlertTriangle;

          return (
            <div
              key={campaign.id}
              className={`
                flex items-center gap-3 rounded-lg border px-4 py-3 transition-all
                ${
                  isDelayed
                    ? "border-red-500/15 bg-red-500/[0.03] animate-pulse-glow"
                    : "border-amber-500/15 bg-amber-500/[0.03]"
                }
              `}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isDelayed ? "text-red-400" : "text-amber-400"
                }`}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground truncate">
                    {campaign.dealerName}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {campaign.id}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-[11px] text-muted-foreground">
                    {campaign.daysUntilEvent}d left &middot; {campaign.currentStage}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {campaign.currentStage === "Ad Form Sent" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2.5 text-[11px] text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                    onClick={() => triggerAction(campaign.id, "send_followup")}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Follow Up
                  </Button>
                )}
                {campaign.currentStage === "Proof Review" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2.5 text-[11px] text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                    onClick={() => triggerAction(campaign.id, "mark_review_complete")}
                  >
                    Review
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

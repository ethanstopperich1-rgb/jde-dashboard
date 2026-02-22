import Link from "next/link";
import { Plus } from "lucide-react";
import { KPICards } from "@/app/dashboard/components/kpi-cards";
import { StageChart } from "@/app/dashboard/components/stage-chart";
import { CampaignTable } from "@/app/dashboard/components/campaign-table";
import { StalledAlerts } from "@/app/dashboard/components/stalled-alerts";
import { ActivityLog } from "@/app/dashboard/components/activity-log";
import { DEMO_CAMPAIGNS, DEMO_ACTIVITIES } from "@/lib/demo-data";
import type { Campaign, ActivityLogEntry } from "@/lib/types";

async function getCampaigns(): Promise<Campaign[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/campaigns`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.campaigns || [];
  } catch {
    return [];
  }
}

export default async function CampaignsPage() {
  const realCampaigns = await getCampaigns();
  const campaigns = realCampaigns.length > 0 ? realCampaigns : DEMO_CAMPAIGNS;
  const activities: ActivityLogEntry[] =
    realCampaigns.length > 0
      ? [
          {
            timestamp: new Date().toISOString(),
            campaignId: "SYSTEM",
            action: "Dashboard loaded",
            details: "Connected to Google Sheets — live data",
            triggeredBy: "system",
          },
        ]
      : DEMO_ACTIVITIES;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Campaign Pipeline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Direct mail campaign automation & tracking</p>
        </div>
        <Link
          href="/campaigns/new"
          className="flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-[13px] font-semibold text-background hover:bg-teal/90 hover:shadow-[0_0_20px_rgba(45,212,191,0.2)] transition-all"
        >
          <Plus className="h-4 w-4" />
          New Campaign
        </Link>
      </div>

      {/* KPI row */}
      <KPICards campaigns={campaigns} />

      {/* Chart + Alerts row */}
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <StageChart campaigns={campaigns} />
        </div>
        <div className="lg:col-span-2">
          <StalledAlerts campaigns={campaigns} />
        </div>
      </div>

      {/* Campaign table */}
      <CampaignTable campaigns={campaigns} />

      {/* Activity log */}
      <ActivityLog activities={activities} />
    </div>
  );
}

import { DashboardHeader } from "./components/dashboard-header";
import { KPICards } from "./components/kpi-cards";
import { StageChart } from "./components/stage-chart";
import { CampaignTable } from "./components/campaign-table";
import { StalledAlerts } from "./components/stalled-alerts";
import { ActivityLog } from "./components/activity-log";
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

export default async function DashboardPage() {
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
    <div className="min-h-screen">
      <DashboardHeader />

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 py-5 space-y-5">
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
      </main>
    </div>
  );
}

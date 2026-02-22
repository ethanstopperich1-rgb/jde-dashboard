"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { PIPELINE_STAGES } from "@/lib/constants";
import type { Campaign } from "@/lib/types";

interface StageChartProps {
  campaigns: Campaign[];
}

const STAGE_BAR_COLORS: Record<string, string> = {
  "Ad Form Sent": "#60a5fa",
  "Ad Form Received": "#818cf8",
  "Submitted to Mail House": "#a78bfa",
  "Proof Review": "#fbbf24",
  "Sent to Dealer": "#fb923c",
  "Dealer Approved": "#34d399",
  "Print Confirmed": "#22c55e",
};

export function StageChart({ campaigns }: StageChartProps) {
  const data = PIPELINE_STAGES.map((stage) => ({
    stage: stage.replace("Submitted to Mail House", "To Mail House"),
    fullName: stage,
    count: campaigns.filter((c) => c.currentStage === stage).length,
  }));

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "320ms" }}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Pipeline Overview</h3>
        <span className="text-[11px] text-muted-foreground font-mono">
          {campaigns.length} total
        </span>
      </div>

      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 12, bottom: 0, left: 0 }}
            barCategoryGap={6}
          >
            <XAxis
              type="number"
              hide
              domain={[0, "dataMax"]}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="stage"
              width={110}
              tick={{
                fill: "#71717a",
                fontSize: 11,
                fontFamily: "var(--font-dm-sans)",
              }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.02)" }}
              contentStyle={{
                backgroundColor: "#18181b",
                border: "1px solid #27272a",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "12px",
                color: "#e4e4e7",
                fontFamily: "var(--font-dm-sans)",
              }}
              formatter={(value) => [`${value}`, "Campaigns"]}
              labelFormatter={(label) => {
                const item = data.find((d) => d.stage === String(label));
                return item?.fullName || String(label);
              }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {data.map((entry) => (
                <Cell
                  key={entry.fullName}
                  fill={STAGE_BAR_COLORS[entry.fullName] || "#71717a"}
                  fillOpacity={0.75}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

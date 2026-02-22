"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  DollarSign,
  TrendingDown,
  TrendingUp,
  Car,
  Mail,
  Target,
  Trophy,
  ArrowUpDown,
} from "lucide-react";
import {
  MONTHLY_GROSS_PROFIT,
  MONTHLY_EVENTS,
  MONTHLY_CARS_SOLD,
  DEMO_TEAMS,
  DEMO_MEMBERS,
  DEMO_EVENTS,
  computeEventKPIs,
} from "@/lib/demo-data-events";

const chartTooltipStyle = {
  backgroundColor: "#18181b",
  border: "1px solid #27272a",
  borderRadius: "8px",
  padding: "8px 12px",
  fontSize: "12px",
  color: "#e4e4e7",
};

function formatCurrency(val: number): string {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val}`;
}

export default function ReportsPage() {
  const kpis = computeEventKPIs(DEMO_EVENTS.filter((e) => e.status === "Completed" || e.status === "In Progress"));

  const insights = [
    { label: "Avg Front Gross", value: "$3,842", icon: DollarSign, color: "from-teal to-emerald-400" },
    { label: "Avg Back Gross", value: "$2,415", icon: TrendingUp, color: "from-blue-400 to-cyan-400" },
    { label: "Avg Gross", value: formatCurrency(kpis.avgGrossProfit), icon: TrendingDown, color: "from-violet-400 to-purple-400" },
    { label: "Avg Cars Sold", value: Math.round(kpis.totalSold / Math.max(kpis.totalEvents, 1)).toString(), icon: Car, color: "from-amber-400 to-orange-400" },
    { label: "Avg Mail Pieces", value: `${Math.round(kpis.totalMailPieces / Math.max(kpis.totalEvents, 1) / 1000)}K`, icon: Mail, color: "from-rose-400 to-pink-400" },
    { label: "Avg Closing Ratio", value: `${kpis.closingRatio}%`, icon: Target, color: "from-emerald-400 to-green-400" },
  ];

  const sortedMembers = [...DEMO_MEMBERS].sort((a, b) => b.grossProfit - a.grossProfit).slice(0, 10);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground tracking-tight">Reports</h1>

      {/* Top row: Gross Profit chart + Key Insights */}
      <div className="grid gap-5 lg:grid-cols-5">
        {/* Gross Profit by Event bar chart */}
        <div className="lg:col-span-3 rounded-xl border border-border/60 bg-card p-5 animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Gross Profit by Month</h3>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_GROSS_PROFIT} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#27272a" }}
                />
                <YAxis
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => formatCurrency(v)}
                />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, "Gross Profit"]}
                />
                <Bar dataKey="value" fill="#2dd4bf" radius={[4, 4, 0, 0]} fillOpacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Key Insights */}
        <div className="lg:col-span-2 rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "80ms" }}>
          <h3 className="text-sm font-semibold text-foreground mb-4">Key Insights</h3>
          <div className="grid grid-cols-2 gap-3">
            {insights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`rounded-lg bg-gradient-to-br ${item.color} p-3 flex flex-col items-center justify-center text-center`}
                >
                  <span className="text-xl font-bold text-white tabular-nums">{item.value}</span>
                  <span className="text-[10px] font-medium text-white/80 uppercase tracking-wider mt-0.5">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Charts row: Gross Profit + Events + Cars Sold trends */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Monthly Events line chart */}
        <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "160ms" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Events</h3>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-teal font-mono font-bold tabular-nums">
                {MONTHLY_EVENTS[MONTHLY_EVENTS.length - 1]?.value || 0}
                <span className="text-muted-foreground font-normal ml-1">THIS MONTH</span>
              </span>
            </div>
          </div>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_EVENTS} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#27272a" }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Line type="monotone" dataKey="value" stroke="#2dd4bf" strokeWidth={2} dot={{ fill: "#2dd4bf", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cars Sold line chart */}
        <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "240ms" }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Cars Sold</h3>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-blue-400 font-mono font-bold tabular-nums">
                {MONTHLY_CARS_SOLD[MONTHLY_CARS_SOLD.length - 1]?.value || 0}
                <span className="text-muted-foreground font-normal ml-1">THIS MONTH</span>
              </span>
            </div>
          </div>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_CARS_SOLD} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#27272a" }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Line type="monotone" dataKey="value" stroke="#60a5fa" strokeWidth={2} dot={{ fill: "#60a5fa", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Leaderboard row: Top Teams + Top Salesmen */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Top Teams */}
        <div className="rounded-xl border border-border/60 bg-card animate-fade-up" style={{ animationDelay: "320ms" }}>
          <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3">
            <Trophy className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-foreground">Top Teams</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground w-8">#</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Team Name</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Events</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">GP</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Avg GP</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Sold</th>
                </tr>
              </thead>
              <tbody>
                {[...DEMO_TEAMS].sort((a, b) => b.grossProfit - a.grossProfit).map((team, i) => (
                  <tr key={team.id} className="border-b border-border/20 hover:bg-white/[0.015] transition-colors">
                    <td className="px-4 py-2.5 font-mono text-sm text-muted-foreground">{i + 1}</td>
                    <td className="px-4 py-2.5 font-semibold text-foreground">{team.name}</td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-muted-foreground">{team.events}</td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-muted-foreground">${team.grossProfit.toLocaleString()}</td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-muted-foreground">${team.avgGrossProfit.toLocaleString()}</td>
                    <td className="px-4 py-2.5 font-mono text-sm font-semibold tabular-nums text-foreground">{team.carsSold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Salesmen */}
        <div className="rounded-xl border border-border/60 bg-card animate-fade-up" style={{ animationDelay: "400ms" }}>
          <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3">
            <Trophy className="h-4 w-4 text-teal" />
            <h3 className="text-sm font-semibold text-foreground">Top Salesmen</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border/40">
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground w-8">#</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Name</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Events</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">GP</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Avg GP</th>
                  <th className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">Sold</th>
                </tr>
              </thead>
              <tbody>
                {sortedMembers.map((member, i) => (
                  <tr key={member.id} className={`border-b border-border/20 hover:bg-white/[0.015] transition-colors ${i % 2 === 1 ? "bg-white/[0.008]" : ""}`}>
                    <td className="px-4 py-2.5 font-mono text-sm text-muted-foreground">{i + 1}</td>
                    <td className="px-4 py-2.5 font-semibold text-foreground whitespace-nowrap">{member.name}</td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-muted-foreground">{member.events}</td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-muted-foreground">${member.grossProfit.toLocaleString()}</td>
                    <td className="px-4 py-2.5 font-mono text-sm tabular-nums text-muted-foreground">${member.avgGrossProfit.toLocaleString()}</td>
                    <td className="px-4 py-2.5 font-mono text-sm font-semibold tabular-nums text-foreground">{member.carsSold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { Activity, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { Campaign } from "@/lib/types";

interface KPICardsProps {
  campaigns: Campaign[];
}

export function KPICards({ campaigns }: KPICardsProps) {
  const active = campaigns.filter((c) => c.currentStage !== "Print Confirmed");
  const onTrack = active.filter((c) => c.status === "On Track").length;
  const atRisk = active.filter((c) => c.status === "At Risk").length;
  const delayed = active.filter((c) => c.status === "Delayed").length;

  const cards = [
    {
      label: "Active Campaigns",
      value: active.length,
      icon: Activity,
      color: "text-teal",
      bg: "bg-teal/[0.06]",
      border: "border-teal/10",
      glow: "",
    },
    {
      label: "On Track",
      value: onTrack,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-400/[0.06]",
      border: "border-emerald-400/10",
      glow: "",
    },
    {
      label: "At Risk",
      value: atRisk,
      icon: AlertTriangle,
      color: "text-amber-400",
      bg: "bg-amber-400/[0.06]",
      border: "border-amber-400/10",
      glow: atRisk > 0 ? "shadow-[0_0_20px_rgba(251,191,36,0.05)]" : "",
    },
    {
      label: "Delayed",
      value: delayed,
      icon: XCircle,
      color: "text-red-400",
      bg: "bg-red-400/[0.06]",
      border: "border-red-400/10",
      glow: delayed > 0 ? "animate-pulse-glow" : "",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`
              group relative overflow-hidden rounded-xl border ${card.border} ${card.bg} ${card.glow}
              px-5 py-4 transition-all duration-300 hover:border-opacity-30
              animate-fade-up
            `}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            {/* Top accent line */}
            <div className={`absolute top-0 left-0 right-0 h-px ${card.bg} opacity-60`} />

            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                  {card.label}
                </span>
                <span className={`text-3xl font-bold tabular-nums tracking-tight ${card.color}`}>
                  {card.value}
                </span>
              </div>
              <div className={`rounded-lg p-2 ${card.bg}`}>
                <Icon className={`h-4 w-4 ${card.color} opacity-60`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

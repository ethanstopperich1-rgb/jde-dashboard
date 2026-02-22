"use client";

import { Bot, User, Mic, Clock } from "lucide-react";
import type { ActivityLogEntry } from "@/lib/types";

interface ActivityLogProps {
  activities: ActivityLogEntry[];
}

const sourceIcons: Record<string, typeof Bot> = {
  system: Bot,
  manual: User,
  voice: Mic,
  cron: Clock,
};

const sourceLabels: Record<string, string> = {
  system: "AI",
  manual: "Manual",
  voice: "Voice",
  cron: "Cron",
};

const sourceColors: Record<string, string> = {
  system: "text-teal bg-teal/10 border-teal/20",
  manual: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  voice: "text-violet-400 bg-violet-400/10 border-violet-400/20",
  cron: "text-muted-foreground bg-muted border-border",
};

function formatTime(timestamp: string): string {
  if (!timestamp) return "";
  try {
    const d = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) return "just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return timestamp;
  }
}

export function ActivityLog({ activities }: ActivityLogProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 animate-fade-up" style={{ animationDelay: "560ms" }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Activity Feed</h3>
        <span className="text-[11px] text-muted-foreground font-mono">
          recent
        </span>
      </div>

      {activities.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">
          No activity yet. Create a campaign to get started.
        </p>
      ) : (
        <div className="flex flex-col">
          {activities.slice(0, 12).map((entry, i) => {
            const Icon = sourceIcons[entry.triggeredBy] || Bot;
            const colors = sourceColors[entry.triggeredBy] || sourceColors.system;

            return (
              <div
                key={`${entry.timestamp}-${i}`}
                className="group flex items-start gap-3 py-2.5 border-b border-border/20 last:border-0"
              >
                {/* Source badge */}
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${colors}`}
                >
                  <Icon className="h-3 w-3" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-foreground truncate">
                      {entry.action}
                    </span>
                    <span className="shrink-0 text-[10px] font-mono text-muted-foreground">
                      {entry.campaignId}
                    </span>
                  </div>
                  {entry.details && (
                    <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
                      {entry.details}
                    </p>
                  )}
                </div>

                {/* Time */}
                <span className="shrink-0 text-[10px] font-mono text-muted-foreground mt-0.5">
                  {formatTime(entry.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

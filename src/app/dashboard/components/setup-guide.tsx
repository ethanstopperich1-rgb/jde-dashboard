"use client";

import Link from "next/link";
import {
  Plus,
  CheckCircle2,
  Circle,
  FolderOpen,
  Mail,
  Table2,
  Calendar,
  Mic,
  ArrowRight,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Step {
  label: string;
  description: string;
  icon: typeof FolderOpen;
  status: "done" | "current" | "upcoming";
  href?: string;
}

export function SetupGuide() {
  const steps: Step[] = [
    {
      label: "Dashboard Deployed",
      description: "Your command center is live and ready.",
      icon: Zap,
      status: "done",
    },
    {
      label: "Voice Agents Created",
      description: "Inbound + outbound bots are configured in Retell.",
      icon: Mic,
      status: "done",
    },
    {
      label: "Connect Google Sheets",
      description: "Add your Google Service Account JSON to connect the master spreadsheet.",
      icon: Table2,
      status: "current",
    },
    {
      label: "Connect Google Drive",
      description: "Campaign folders will be auto-created for each new event.",
      icon: FolderOpen,
      status: "upcoming",
    },
    {
      label: "Connect Gmail",
      description: "Incoming emails from dealers and mail house are auto-parsed by Claude.",
      icon: Mail,
      status: "upcoming",
    },
    {
      label: "Connect Calendar",
      description: "Milestone events are auto-created for every campaign timeline.",
      icon: Calendar,
      status: "upcoming",
    },
  ];

  return (
    <div className="space-y-5 animate-fade-up" style={{ animationDelay: "200ms" }}>
      {/* Welcome card */}
      <div className="rounded-xl border border-teal/20 bg-teal/[0.03] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal/10 border border-teal/20">
            <Zap className="h-7 w-7 text-teal" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-foreground mb-1">
              Welcome to JDE Orchestrator
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your direct mail command center is ready. Create your first campaign to see
              everything in action — KPIs, pipeline tracking, AI orchestration, and voice agents.
            </p>
          </div>
          <Link href="/campaigns/new">
            <Button className="h-11 bg-teal text-background font-semibold hover:bg-teal/90 hover:shadow-[0_0_20px_rgba(45,212,191,0.2)] transition-all gap-2">
              <Plus className="h-4 w-4" />
              Create First Campaign
            </Button>
          </Link>
        </div>
      </div>

      {/* Setup progress */}
      <div className="rounded-xl border border-border/60 bg-card p-6">
        <h3 className="text-sm font-semibold text-foreground mb-4">Setup Progress</h3>
        <div className="space-y-3">
          {steps.map((step, i) => {
            const Icon = step.icon;
            const isDone = step.status === "done";
            const isCurrent = step.status === "current";

            return (
              <div
                key={step.label}
                className={`flex items-start gap-4 rounded-lg px-4 py-3 transition-all ${
                  isCurrent
                    ? "bg-teal/[0.04] border border-teal/15"
                    : isDone
                    ? "opacity-60"
                    : "opacity-40"
                }`}
              >
                {/* Step indicator */}
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : isCurrent ? (
                    <div className="h-5 w-5 rounded-full border-2 border-teal flex items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-teal animate-pulse" />
                    </div>
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground/40" />
                  )}
                </div>

                {/* Icon */}
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isDone
                      ? "bg-emerald-400/10 text-emerald-400"
                      : isCurrent
                      ? "bg-teal/10 text-teal"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">
                    {step.label}
                    {isDone && (
                      <span className="ml-2 text-[10px] font-mono text-emerald-400">DONE</span>
                    )}
                    {isCurrent && (
                      <span className="ml-2 text-[10px] font-mono text-teal">NEXT</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {step.description}
                  </p>
                </div>

                {/* Action */}
                {step.href && (
                  <a href={step.href} target="_blank" rel="noopener noreferrer">
                    <ArrowRight className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors mt-1" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/campaigns/new"
          className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card p-4 hover:border-teal/20 hover:bg-teal/[0.02] transition-all"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 text-teal">
            <Plus className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">New Campaign</div>
            <div className="text-xs text-muted-foreground">Start a direct mail workflow</div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link
          href="/agents"
          className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card p-4 hover:border-violet-500/20 hover:bg-violet-500/[0.02] transition-all"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
            <Mic className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">Voice Agents</div>
            <div className="text-xs text-muted-foreground">Inbound + outbound bots</div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>

        <Link
          href="/settings"
          className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card p-4 hover:border-blue-500/20 hover:bg-blue-500/[0.02] transition-all"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
            <Table2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">Settings</div>
            <div className="text-xs text-muted-foreground">Connect Google APIs</div>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>
    </div>
  );
}

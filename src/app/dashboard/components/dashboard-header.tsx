"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, RefreshCw, Mic, Settings, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardHeader() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        {/* Left — Logo + title */}
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal/10 border border-teal/20">
            <Mail className="h-4 w-4 text-teal" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-foreground leading-none">
              JDE Orchestrator
            </span>
            <span className="text-[10px] text-muted-foreground tracking-wide uppercase">
              Command Center
            </span>
          </div>
        </Link>

        {/* Right — Actions */}
        <div className="flex items-center gap-1.5">
          <Link href="/agents">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <Mic className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Voice Agents</span>
            </Button>
          </Link>
          <Link href="/settings">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            onClick={() => router.refresh()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Link href="/campaigns/new">
            <Button
              size="sm"
              className="h-8 bg-teal text-background text-xs font-semibold hover:bg-teal/90 hover:shadow-[0_0_16px_rgba(45,212,191,0.2)] transition-all gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Campaign</span>
              <span className="sm:hidden">New</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

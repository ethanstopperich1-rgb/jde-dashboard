"use client";

import Link from "next/link";
import { Info, ArrowRight, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DemoBanner() {
  return (
    <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] px-5 py-4 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Info className="h-4 w-4 text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Demo Mode
            </p>
            <p className="text-xs text-muted-foreground">
              Showing sample data. Connect Google Sheets to see live campaigns.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/settings">
            <Button
              size="sm"
              variant="ghost"
              className="h-8 text-xs text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 gap-1.5"
            >
              <Plug className="h-3.5 w-3.5" />
              Connect APIs
              <ArrowRight className="h-3 w-3" />
            </Button>
          </Link>
          <Link href="/campaigns/new">
            <Button
              size="sm"
              className="h-8 bg-teal text-background text-xs font-semibold hover:bg-teal/90 gap-1"
            >
              Create Real Campaign
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

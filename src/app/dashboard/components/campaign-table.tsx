"use client";

import { useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  Search,
  ArrowUpDown,
  ExternalLink,
  FolderOpen,
  CheckCircle,
  Send,
  ThumbsUp,
  MoreHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { Campaign } from "@/lib/types";

interface CampaignTableProps {
  campaigns: Campaign[];
}

const statusStyles: Record<string, string> = {
  "On Track": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "At Risk": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Delayed": "bg-red-500/10 text-red-400 border-red-500/20",
};

const stageStyles: Record<string, string> = {
  "Ad Form Sent": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Ad Form Received": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  "Submitted to Mail House": "bg-violet-500/10 text-violet-400 border-violet-500/20",
  "Proof Review": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Sent to Dealer": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "Dealer Approved": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "Print Confirmed": "bg-green-500/10 text-green-400 border-green-500/20",
};

async function triggerAction(campaignId: string, action: string) {
  try {
    const res = await fetch(`/api/campaigns/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      window.location.reload();
    }
  } catch (error) {
    console.error("Action failed:", error);
  }
}

const columns: ColumnDef<Campaign>[] = [
  {
    accessorKey: "dealerName",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 text-left"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Dealer
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-semibold text-foreground whitespace-nowrap">
        {row.original.dealerName}
      </span>
    ),
  },
  {
    accessorKey: "eventDate",
    header: "Event",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(row.original.eventDate)}
      </span>
    ),
  },
  {
    accessorKey: "eventLocation",
    header: "Market",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground whitespace-nowrap">
        {row.original.eventLocation}
      </span>
    ),
  },
  {
    accessorKey: "currentStage",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 text-left"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Stage
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => {
      const stage = row.original.currentStage;
      return (
        <Badge
          variant="outline"
          className={`${stageStyles[stage] || ""} text-[10px] font-medium px-2 py-0.5 whitespace-nowrap`}
        >
          {stage}
        </Badge>
      );
    },
  },
  {
    accessorKey: "daysUntilEvent",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 text-left"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Days
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => {
      const days = row.original.daysUntilEvent;
      return (
        <span
          className={`font-mono text-sm font-semibold tabular-nums ${
            days < 7 ? "text-red-400" : days < 14 ? "text-amber-400" : "text-muted-foreground"
          }`}
        >
          {days}d
        </span>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge
          variant="outline"
          className={`${statusStyles[status] || ""} text-[10px] font-semibold px-2 py-0.5`}
        >
          {status === "On Track" ? "\u2022" : status === "At Risk" ? "\u25B2" : "\u2716"}{" "}
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "proofCount",
    header: "Proofs",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.original.proofCount || "—"}
      </span>
    ),
  },
  {
    accessorKey: "lastAction",
    header: "Last Action",
    cell: ({ row }) => (
      <span
        className="max-w-[180px] truncate text-xs text-muted-foreground block"
        title={row.original.lastAction}
      >
        {row.original.lastAction || "—"}
      </span>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => {
      const c = row.original;
      return <ActionMenu campaign={c} />;
    },
  },
];

function ActionMenu({ campaign }: { campaign: Campaign }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-muted-foreground hover:text-foreground"
        onClick={() => setOpen(!open)}
      >
        <MoreHorizontal className="h-4 w-4" />
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-8 z-50 w-52 rounded-lg border border-border bg-card p-1 shadow-xl shadow-black/30">
            {campaign.driveFolderUrl && (
              <a
                href={campaign.driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                View in Drive
                <ExternalLink className="h-3 w-3 ml-auto opacity-40" />
              </a>
            )}
            {campaign.ghlLink && (
              <a
                href={campaign.ghlLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View in GHL
                <ExternalLink className="h-3 w-3 ml-auto opacity-40" />
              </a>
            )}
            <div className="my-1 h-px bg-border" />
            {campaign.currentStage === "Proof Review" && (
              <button
                onClick={() => {
                  setOpen(false);
                  triggerAction(campaign.id, "mark_review_complete");
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                Mark Review Complete
              </button>
            )}
            {campaign.currentStage === "Ad Form Sent" && (
              <button
                onClick={() => {
                  setOpen(false);
                  triggerAction(campaign.id, "send_followup");
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-blue-400 hover:bg-blue-500/10 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Send Follow-Up
              </button>
            )}
            {campaign.currentStage === "Sent to Dealer" && (
              <button
                onClick={() => {
                  setOpen(false);
                  triggerAction(campaign.id, "mark_dealer_approved");
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-amber-400 hover:bg-amber-500/10 transition-colors"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                Mark Dealer Approved
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function CampaignTable({ campaigns }: CampaignTableProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "daysUntilEvent", desc: false },
  ]);
  const [globalFilter, setGlobalFilter] = useState("");

  const data = useMemo(() => campaigns, [campaigns]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: (row, _columnId, filterValue) => {
      const search = filterValue.toLowerCase();
      return (
        row.original.dealerName.toLowerCase().includes(search) ||
        row.original.eventLocation.toLowerCase().includes(search) ||
        row.original.currentStage.toLowerCase().includes(search) ||
        row.original.id.toLowerCase().includes(search)
      );
    },
  });

  return (
    <div className="rounded-xl border border-border/60 bg-card animate-fade-up" style={{ animationDelay: "400ms" }}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
        <h3 className="text-sm font-semibold text-foreground">All Campaigns</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search dealer, market..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="h-8 w-64 rounded-md border border-border/60 bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-teal/30 focus:outline-none focus:ring-1 focus:ring-teal/20 transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border/40">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="sticky top-0 bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No campaigns found
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row, i) => (
                <tr
                  key={row.id}
                  className={`
                    border-b border-border/20 transition-colors hover:bg-white/[0.015]
                    ${i % 2 === 1 ? "bg-white/[0.008]" : ""}
                  `}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-2.5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-border/40 px-5 py-2.5">
        <span className="text-[11px] text-muted-foreground font-mono">
          {table.getFilteredRowModel().rows.length} campaign{table.getFilteredRowModel().rows.length !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
}

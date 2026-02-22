"use client";

import { useState, useMemo } from "react";
import {
  Calendar,
  Mail,
  Car,
  DollarSign,
  TrendingUp,
  Target,
  Plus,
  Search,
  ArrowUpDown,
  ChevronDown,
} from "lucide-react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DEMO_EVENTS, computeEventKPIs, type DemoEvent } from "@/lib/demo-data-events";

const statusStyles: Record<string, string> = {
  "Completed": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "In Progress": "bg-teal/10 text-teal border-teal/20",
  "Upcoming": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "Cancelled": "bg-red-500/10 text-red-400 border-red-500/20",
};

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return value.toLocaleString();
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const columns: ColumnDef<DemoEvent>[] = [
  {
    accessorKey: "dealership",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 text-left"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Dealership
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-semibold text-foreground whitespace-nowrap">
        {row.original.dealership}
      </span>
    ),
  },
  {
    accessorKey: "mailPieces",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Mail Pieces
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-mono text-sm text-muted-foreground tabular-nums">
        {row.original.mailPieces.toLocaleString()}
      </span>
    ),
  },
  {
    accessorKey: "team",
    header: "Team",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.team}</span>
    ),
  },
  {
    accessorKey: "teamLeader",
    header: "Team Leader",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground whitespace-nowrap">
        {row.original.teamLeader}
      </span>
    ),
  },
  {
    accessorKey: "accountExecutive",
    header: "Account Exec",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground whitespace-nowrap">
        {row.original.accountExecutive}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <Badge
          variant="outline"
          className={`${statusStyles[status] || ""} text-[10px] font-semibold px-2.5 py-0.5`}
        >
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "startDate",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Start
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(row.original.startDate)}
      </span>
    ),
  },
  {
    accessorKey: "endDate",
    header: "End",
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
        {formatDate(row.original.endDate)}
      </span>
    ),
  },
  {
    accessorKey: "sold",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Sold
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
        {row.original.sold || "—"}
      </span>
    ),
  },
  {
    accessorKey: "grossProfit",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Gross Profit
        <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-mono text-sm text-muted-foreground tabular-nums">
        {row.original.grossProfit ? `$${row.original.grossProfit.toLocaleString()}` : "—"}
      </span>
    ),
  },
  {
    accessorKey: "closingRatio",
    header: "Close %",
    cell: ({ row }) => (
      <span className="font-mono text-sm text-muted-foreground tabular-nums">
        {row.original.closingRatio ? `${row.original.closingRatio}%` : "—"}
      </span>
    ),
  },
];

const DATE_RANGES = [
  "All Events",
  "Upcoming",
  "This Month",
  "Last Month",
  "Last 3 Months",
  "This Year",
] as const;

export default function EventsPage() {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "startDate", desc: true },
  ]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [dateRange, setDateRange] = useState<string>("All Events");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const filteredEvents = useMemo(() => {
    const now = new Date();
    return DEMO_EVENTS.filter((event) => {
      const start = new Date(event.startDate);
      switch (dateRange) {
        case "Upcoming":
          return start >= now;
        case "This Month":
          return start.getMonth() === now.getMonth() && start.getFullYear() === now.getFullYear();
        case "Last Month": {
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          return start.getMonth() === lastMonth.getMonth() && start.getFullYear() === lastMonth.getFullYear();
        }
        case "Last 3 Months": {
          const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
          return start >= threeMonthsAgo;
        }
        case "This Year":
          return start.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    });
  }, [dateRange]);

  const kpis = useMemo(() => computeEventKPIs(filteredEvents), [filteredEvents]);

  const kpiCards = [
    {
      label: "Events",
      value: kpis.totalEvents.toString(),
      icon: Calendar,
      gradient: "from-teal/15 to-teal/5",
      iconBg: "bg-teal/10",
      iconColor: "text-teal",
      valueColor: "text-teal",
    },
    {
      label: "Mail Pieces",
      value: formatNumber(kpis.totalMailPieces),
      icon: Mail,
      gradient: "from-blue-500/15 to-blue-500/5",
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-400",
      valueColor: "text-blue-400",
    },
    {
      label: "Sold",
      value: kpis.totalSold.toLocaleString(),
      icon: Car,
      gradient: "from-violet-500/15 to-violet-500/5",
      iconBg: "bg-violet-500/10",
      iconColor: "text-violet-400",
      valueColor: "text-violet-400",
    },
    {
      label: "Gross Profit",
      value: formatCurrency(kpis.totalGrossProfit),
      icon: DollarSign,
      gradient: "from-emerald-500/15 to-emerald-500/5",
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
      valueColor: "text-emerald-400",
    },
    {
      label: "Avg Gross Profit",
      value: formatCurrency(kpis.avgGrossProfit),
      icon: TrendingUp,
      gradient: "from-amber-500/15 to-amber-500/5",
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-400",
      valueColor: "text-amber-400",
    },
    {
      label: "Closing Ratio",
      value: `${kpis.closingRatio}%`,
      icon: Target,
      gradient: "from-rose-500/15 to-rose-500/5",
      iconBg: "bg-rose-500/10",
      iconColor: "text-rose-400",
      valueColor: "text-rose-400",
    },
  ];

  const table = useReactTable({
    data: filteredEvents,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 15 } },
    globalFilterFn: (row, _columnId, filterValue) => {
      const search = filterValue.toLowerCase();
      return (
        row.original.dealership.toLowerCase().includes(search) ||
        row.original.team.toLowerCase().includes(search) ||
        row.original.market.toLowerCase().includes(search) ||
        row.original.accountExecutive.toLowerCase().includes(search)
      );
    },
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Events</h1>
        <div className="flex items-center gap-3">
          {/* Date range picker */}
          <div className="relative">
            <button
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="flex items-center gap-2 rounded-lg border border-border/60 bg-card px-3.5 py-2 text-[13px] text-foreground hover:border-border transition-colors"
            >
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              {dateRange}
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            {showDatePicker && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDatePicker(false)} />
                <div className="absolute right-0 top-full mt-1 z-50 w-48 rounded-lg border border-border bg-card p-1 shadow-xl shadow-black/30">
                  {DATE_RANGES.map((range) => (
                    <button
                      key={range}
                      onClick={() => {
                        setDateRange(range);
                        setShowDatePicker(false);
                      }}
                      className={`
                        w-full text-left rounded-md px-3 py-2 text-[13px] transition-colors
                        ${dateRange === range
                          ? "bg-teal/10 text-teal font-medium"
                          : "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground"
                        }
                      `}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* New Event button */}
          <button className="flex items-center gap-2 rounded-lg bg-teal px-4 py-2 text-[13px] font-semibold text-background hover:bg-teal/90 hover:shadow-[0_0_20px_rgba(45,212,191,0.2)] transition-all">
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`
                relative overflow-hidden rounded-xl border border-border/40 bg-gradient-to-br ${card.gradient}
                px-4 py-4 animate-fade-up
              `}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex flex-col items-center text-center gap-2">
                <div className={`rounded-full p-2.5 ${card.iconBg}`}>
                  <Icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>
                <span className={`text-2xl font-bold tabular-nums tracking-tight ${card.valueColor}`}>
                  {card.value}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                  {card.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Events Table */}
      <div className="rounded-xl border border-border/60 bg-card animate-fade-up" style={{ animationDelay: "360ms" }}>
        {/* Table Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
          <h3 className="text-sm font-semibold text-foreground">All Events</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search dealership, market..."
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
                    No events found
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row, i) => (
                  <tr
                    key={row.id}
                    className={`
                      border-b border-border/20 transition-colors hover:bg-white/[0.015] cursor-pointer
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

        {/* Footer with pagination */}
        <div className="flex items-center justify-between border-t border-border/40 px-5 py-2.5">
          <span className="text-[11px] text-muted-foreground font-mono">
            Showing {table.getRowModel().rows.length} of {table.getFilteredRowModel().rows.length} events
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="rounded-md border border-border/60 px-3 py-1 text-[11px] text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="rounded-md border border-border/60 px-3 py-1 text-[11px] text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

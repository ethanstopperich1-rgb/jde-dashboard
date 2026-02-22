"use client";

import { useState } from "react";
import {
  Users,
  Trophy,
  UserCheck,
  DollarSign,
  Target,
  TrendingUp,
  Search,
  ArrowUpDown,
  ChevronDown,
} from "lucide-react";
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
  DEMO_TEAMS,
  DEMO_MEMBERS,
  DEMO_ACCOUNT_EXECUTIVES,
  type DemoTeam,
  type DemoMember,
  type DemoAccountExecutive,
} from "@/lib/demo-data-events";

const TABS = ["Teams", "Members", "Account Executives"] as const;

// ── Member columns ──────────────────────────────────────────
const memberColumns: ColumnDef<DemoMember>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Name <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => <span className="font-semibold text-foreground whitespace-nowrap">{row.original.name}</span>,
  },
  {
    accessorKey: "team",
    header: "Team",
    cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.team}</span>,
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.role}</span>,
  },
  {
    accessorKey: "events",
    header: ({ column }) => (
      <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Events <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">{row.original.events}</span>,
  },
  {
    accessorKey: "carsSold",
    header: ({ column }) => (
      <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Cars Sold <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{row.original.carsSold}</span>,
  },
  {
    accessorKey: "grossProfit",
    header: ({ column }) => (
      <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Gross Profit <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">${row.original.grossProfit.toLocaleString()}</span>,
  },
  {
    accessorKey: "avgGrossProfit",
    header: "Avg GP",
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">${row.original.avgGrossProfit.toLocaleString()}</span>,
  },
];

// ── Account Executive columns ───────────────────────────────
const aeColumns: ColumnDef<DemoAccountExecutive>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <span className="font-semibold text-foreground">{row.original.name}</span>,
  },
  {
    accessorKey: "events",
    header: "Events",
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">{row.original.events}</span>,
  },
  {
    accessorKey: "totalSold",
    header: "Total Sold",
    cell: ({ row }) => <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{row.original.totalSold}</span>,
  },
  {
    accessorKey: "grossProfit",
    header: "Gross Profit",
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">${row.original.grossProfit.toLocaleString()}</span>,
  },
  {
    accessorKey: "avgGrossProfit",
    header: "Avg GP",
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">${row.original.avgGrossProfit.toLocaleString()}</span>,
  },
];

export default function TeamsPage() {
  const [activeTab, setActiveTab] = useState<string>("Teams");
  const [teamFilter, setTeamFilter] = useState<string>("All");
  const [memberSorting, setMemberSorting] = useState<SortingState>([{ id: "grossProfit", desc: true }]);
  const [aeSorting, setAeSorting] = useState<SortingState>([]);
  const [memberGlobalFilter, setMemberGlobalFilter] = useState("");

  const filteredMembers = teamFilter === "All"
    ? DEMO_MEMBERS
    : DEMO_MEMBERS.filter((m) => m.team === teamFilter);

  const memberTable = useReactTable({
    data: filteredMembers,
    columns: memberColumns,
    state: { sorting: memberSorting, globalFilter: memberGlobalFilter },
    onSortingChange: setMemberSorting,
    onGlobalFilterChange: setMemberGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const aeTable = useReactTable({
    data: DEMO_ACCOUNT_EXECUTIVES,
    columns: aeColumns,
    state: { sorting: aeSorting },
    onSortingChange: setAeSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <h1 className="text-2xl font-bold text-foreground tracking-tight">Teams</h1>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border/40 pb-px">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              relative px-4 py-2.5 text-[13px] font-medium transition-colors rounded-t-lg
              ${activeTab === tab
                ? "text-teal"
                : "text-muted-foreground hover:text-foreground"
              }
            `}
          >
            {tab}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-teal rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Teams Tab */}
      {activeTab === "Teams" && (
        <div className="grid gap-5 md:grid-cols-2">
          {DEMO_TEAMS.map((team, i) => (
            <div
              key={team.id}
              className="rounded-xl border border-border/60 bg-card overflow-hidden animate-fade-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              {/* Team header */}
              <div className="flex items-center gap-3 border-b border-border/40 px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 border border-teal/20">
                  <Users className="h-5 w-5 text-teal" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">{team.name}</h3>
                  <span className="text-[11px] text-muted-foreground">{team.members.length} members</span>
                </div>
              </div>

              {/* Team stats */}
              <div className="grid grid-cols-2 gap-px bg-border/20">
                {[
                  { label: "Events", value: team.events, icon: Trophy, color: "text-teal" },
                  { label: "Cars Sold", value: team.carsSold.toLocaleString(), icon: Target, color: "text-blue-400" },
                  { label: "Gross Profit", value: `$${(team.grossProfit / 1000000).toFixed(1)}M`, icon: DollarSign, color: "text-emerald-400" },
                  { label: "Avg GP", value: `$${team.avgGrossProfit.toLocaleString()}`, icon: TrendingUp, color: "text-amber-400" },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-card px-5 py-3 flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${color} opacity-60`} />
                    <div className="flex flex-col">
                      <span className={`text-lg font-bold tabular-nums ${color}`}>{value}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Closing ratio bar */}
              <div className="px-5 py-3 border-t border-border/20">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-muted-foreground">Closing Ratio</span>
                  <span className="text-sm font-bold text-teal font-mono tabular-nums">{team.closingRatio}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-border/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal to-emerald-400 transition-all duration-1000"
                    style={{ width: `${Math.min(team.closingRatio * 5, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Members Tab */}
      {activeTab === "Members" && (
        <div className="rounded-xl border border-border/60 bg-card animate-fade-up">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
            <h3 className="text-sm font-semibold text-foreground">Team Members</h3>
            <div className="flex items-center gap-3">
              {/* Team filter */}
              <div className="relative">
                <select
                  value={teamFilter}
                  onChange={(e) => setTeamFilter(e.target.value)}
                  className="h-8 rounded-md border border-border/60 bg-background px-3 pr-8 text-xs text-foreground focus:border-teal/30 focus:outline-none appearance-none cursor-pointer"
                >
                  <option value="All">All Teams</option>
                  {DEMO_TEAMS.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={memberGlobalFilter}
                  onChange={(e) => setMemberGlobalFilter(e.target.value)}
                  className="h-8 w-48 rounded-md border border-border/60 bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-teal/30 focus:outline-none focus:ring-1 focus:ring-teal/20 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                {memberTable.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="border-b border-border/40">
                    {hg.headers.map((header) => (
                      <th key={header.id} className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {memberTable.getRowModel().rows.map((row, i) => (
                  <tr key={row.id} className={`border-b border-border/20 transition-colors hover:bg-white/[0.015] ${i % 2 === 1 ? "bg-white/[0.008]" : ""}`}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-2.5">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border/40 px-5 py-2.5">
            <span className="text-[11px] text-muted-foreground font-mono">
              {memberTable.getFilteredRowModel().rows.length} member{memberTable.getFilteredRowModel().rows.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      )}

      {/* Account Executives Tab */}
      {activeTab === "Account Executives" && (
        <div className="rounded-xl border border-border/60 bg-card animate-fade-up">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
            <h3 className="text-sm font-semibold text-foreground">Account Executives</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                {aeTable.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="border-b border-border/40">
                    {hg.headers.map((header) => (
                      <th key={header.id} className="bg-card px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {aeTable.getRowModel().rows.map((row, i) => (
                  <tr key={row.id} className={`border-b border-border/20 transition-colors hover:bg-white/[0.015] ${i % 2 === 1 ? "bg-white/[0.008]" : ""}`}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-2.5">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border/40 px-5 py-2.5">
            <span className="text-[11px] text-muted-foreground font-mono">
              {DEMO_ACCOUNT_EXECUTIVES.length} account executive{DEMO_ACCOUNT_EXECUTIVES.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

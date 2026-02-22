"use client";

import { useState } from "react";
import {
  Search,
  ArrowUpDown,
  Building2,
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
import { DEMO_DEALERSHIPS, type DemoDealership } from "@/lib/demo-data-events";

const columns: ColumnDef<DemoDealership>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <button className="flex items-center gap-1 text-left" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Dealership <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/[0.06] border border-teal/10">
          <Building2 className="h-4 w-4 text-teal/60" />
        </div>
        <span className="font-semibold text-foreground whitespace-nowrap">{row.original.name}</span>
      </div>
    ),
  },
  {
    accessorKey: "state",
    header: ({ column }) => (
      <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        State <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => <span className="text-sm text-muted-foreground font-mono">{row.original.state}</span>,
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
    cell: ({ row }) => <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{row.original.carsSold || "—"}</span>,
  },
  {
    accessorKey: "avgCarsSold",
    header: "Avg Sold",
    cell: ({ row }) => <span className="font-mono text-sm tabular-nums text-muted-foreground">{row.original.avgCarsSold || "—"}</span>,
  },
  {
    accessorKey: "grossProfit",
    header: ({ column }) => (
      <button className="flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Gross Profit <ArrowUpDown className="h-3 w-3 opacity-40" />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-mono text-sm tabular-nums text-muted-foreground">
        {row.original.grossProfit ? `$${row.original.grossProfit.toLocaleString()}` : "—"}
      </span>
    ),
  },
  {
    accessorKey: "avgGrossProfit",
    header: "Avg GP",
    cell: ({ row }) => (
      <span className="font-mono text-sm tabular-nums text-muted-foreground">
        {row.original.avgGrossProfit ? `$${row.original.avgGrossProfit.toLocaleString()}` : "—"}
      </span>
    ),
  },
];

export default function DealershipsPage() {
  const [sorting, setSorting] = useState<SortingState>([{ id: "grossProfit", desc: true }]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useReactTable({
    data: DEMO_DEALERSHIPS,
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
        row.original.name.toLowerCase().includes(search) ||
        row.original.state.toLowerCase().includes(search)
      );
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground tracking-tight">Dealerships</h1>

      <div className="rounded-xl border border-border/60 bg-card animate-fade-up">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
          <h3 className="text-sm font-semibold text-foreground">
            All Dealerships
            <span className="ml-2 text-muted-foreground font-mono text-[11px]">({DEMO_DEALERSHIPS.length})</span>
          </h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search dealership, state..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="h-8 w-64 rounded-md border border-border/60 bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-teal/30 focus:outline-none focus:ring-1 focus:ring-teal/20 transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              {table.getHeaderGroups().map((hg) => (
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
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-muted-foreground">
                    No dealerships found
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row, i) => (
                  <tr key={row.id} className={`border-b border-border/20 transition-colors hover:bg-white/[0.015] cursor-pointer ${i % 2 === 1 ? "bg-white/[0.008]" : ""}`}>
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

        <div className="border-t border-border/40 px-5 py-2.5">
          <span className="text-[11px] text-muted-foreground font-mono">
            {table.getFilteredRowModel().rows.length} dealership{table.getFilteredRowModel().rows.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <div className="min-h-screen">
      {/* Top bar skeleton */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md animate-shimmer" />
            <div className="flex flex-col gap-1">
              <div className="h-3.5 w-28 rounded animate-shimmer" />
              <div className="h-2.5 w-20 rounded animate-shimmer" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-20 rounded-md animate-shimmer" />
            <div className="h-8 w-32 rounded-md animate-shimmer" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-6 space-y-5">
        {/* KPI skeleton */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-border/30 bg-card px-5 py-4"
            >
              <div className="h-3 w-24 rounded animate-shimmer mb-3" />
              <div className="h-8 w-12 rounded animate-shimmer" />
            </div>
          ))}
        </div>

        {/* Chart + alerts skeleton */}
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <div className="rounded-xl border border-border/30 bg-card p-5">
              <div className="h-4 w-32 rounded animate-shimmer mb-4" />
              <div className="h-[200px] animate-shimmer rounded" />
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-border/30 bg-card p-5">
              <div className="h-4 w-32 rounded animate-shimmer mb-4" />
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-lg animate-shimmer" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Table skeleton */}
        <div className="rounded-xl border border-border/30 bg-card">
          <div className="border-b border-border/30 px-5 py-3 flex justify-between items-center">
            <div className="h-4 w-24 rounded animate-shimmer" />
            <div className="h-8 w-64 rounded-md animate-shimmer" />
          </div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-border/20 px-5 py-3"
            >
              <div className="h-4 w-32 rounded animate-shimmer" />
              <div className="h-4 w-20 rounded animate-shimmer" />
              <div className="h-4 w-24 rounded animate-shimmer" />
              <div className="h-5 w-28 rounded-full animate-shimmer" />
              <div className="h-4 w-8 rounded animate-shimmer" />
              <div className="h-5 w-20 rounded-full animate-shimmer" />
              <div className="flex-1" />
              <div className="h-7 w-7 rounded animate-shimmer" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

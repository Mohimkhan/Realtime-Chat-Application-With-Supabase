export function LeaderboardRowSkeleton() {
  return (
    <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 animate-pulse flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0 flex-1">
        <div className="h-8 w-8 rounded-lg bg-black/10 dark:bg-white/10 shrink-0" />
        <div className="h-11 w-11 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
        <div className="space-y-2 flex-1 max-w-[200px]">
          <div className="h-4 w-3/4 rounded-md bg-black/10 dark:bg-white/10" />
          <div className="h-3 w-1/2 rounded-md bg-black/10 dark:bg-white/10" />
        </div>
      </div>
      <div className="hidden sm:flex items-center gap-6">
        <div className="h-4 w-16 rounded-md bg-black/10 dark:bg-white/10" />
        <div className="h-4 w-16 rounded-md bg-black/10 dark:bg-white/10" />
        <div className="h-4 w-16 rounded-md bg-black/10 dark:bg-white/10" />
      </div>
      <div className="h-7 w-20 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="flex-1 flex flex-col gap-6 mt-10 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-44 rounded-md bg-black/10 dark:bg-white/10 animate-pulse" />
          <div className="h-4 w-64 rounded-md bg-black/10 dark:bg-white/10 animate-pulse" />
        </div>
        <div className="h-8 w-24 rounded-md bg-black/10 dark:bg-white/10 animate-pulse" />
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <LeaderboardRowSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function ProfilePageSkeleton() {
  return (
    <div className="flex-1 flex flex-col gap-6 mt-10 max-w-4xl w-full mx-auto">
      <div className="h-9 w-36 rounded-md bg-black/10 dark:bg-white/10 animate-pulse" />

      <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-6 animate-pulse flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="h-24 w-24 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
        <div className="space-y-3 flex-1 w-full">
          <div className="h-7 w-48 rounded-md bg-black/10 dark:bg-white/10" />
          <div className="h-4 w-32 rounded-md bg-black/10 dark:bg-white/10" />
          <div className="flex gap-3 pt-2">
            <div className="h-7 w-24 rounded-full bg-black/10 dark:bg-white/10" />
            <div className="h-7 w-28 rounded-full bg-black/10 dark:bg-white/10" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 animate-pulse space-y-2"
          >
            <div className="h-4 w-20 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-7 w-12 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 animate-pulse"
          >
            <div className="h-5 w-2/3 rounded-md bg-black/10 dark:bg-white/10 mb-2" />
            <div className="h-3 w-1/3 rounded-md bg-black/10 dark:bg-white/10 mb-6" />
            <div className="h-8 w-24 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

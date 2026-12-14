export function SettingsSkeleton() {
  return (
    <div className="flex-1 flex flex-col gap-6 mt-8 w-full overflow-hidden">
      <div className="space-y-2">
        <div className="h-8 w-40 rounded-md bg-black/10 dark:bg-white/10 animate-pulse" />
        <div className="h-4 w-72 rounded-md bg-black/10 dark:bg-white/10 animate-pulse" />
      </div>

      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-6 animate-pulse space-y-4"
        >
          <div className="space-y-2">
            <div className="h-5 w-44 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-3.5 w-64 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="h-10 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-10 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
          <div className="h-9 w-32 rounded-md bg-black/10 dark:bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export default function WishFormSkeleton() {
  return (
    <div className="min-h-[calc(100vh-7rem)] w-full md:min-h-0 md:py-2">
      <div className="mx-auto w-full animate-pulse md:max-w-2xl md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        {/* Header shimmer */}
        <div className="bg-header-gradient/60 px-4 pb-6 pt-5 sm:px-6 md:px-8 md:py-6">
          <div className="h-6 w-28 rounded-full bg-white/15" />
          <div className="mt-3 h-9 w-44 rounded-lg bg-white/20" />
          <div className="mt-2 h-4 w-72 max-w-full rounded bg-white/15" />
        </div>

        {/* Form fields shimmer */}
        <div className="space-y-6 px-4 py-6 sm:px-6 md:px-8 md:py-7">
          <div className="space-y-2">
            <div className="h-4 w-24 rounded bg-zinc-800" />
            <div className="h-12 w-full rounded-xl bg-zinc-800/80" />
          </div>

          <div className="space-y-2">
            <div className="h-4 w-40 rounded bg-zinc-800" />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 rounded-2xl bg-zinc-800/80" />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-4 w-28 rounded bg-zinc-800" />
            <div className="h-24 w-full rounded-xl bg-zinc-800/80" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_10.5rem]">
            <div className="h-12 rounded-xl bg-zinc-800/80" />
            <div className="h-12 rounded-xl bg-zinc-800/80" />
          </div>

          <div className="h-12 w-full rounded-xl bg-zinc-800/80" />
          <div className="h-20 w-full rounded-2xl bg-zinc-800/70" />
        </div>
      </div>
    </div>
  );
}

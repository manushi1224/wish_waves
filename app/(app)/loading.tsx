// Shown automatically by Next.js while switching between logged-in pages
export default function AppLoading() {
  return (
    <div className="space-y-6 px-4 py-6 md:px-0 md:py-0">
      <div className="h-32 w-full animate-pulse rounded-2xl bg-card" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-44 animate-pulse rounded-2xl bg-card" />
        <div className="h-44 animate-pulse rounded-2xl bg-card" />
        <div className="h-44 animate-pulse rounded-2xl bg-card" />
      </div>
    </div>
  );
}

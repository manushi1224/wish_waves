import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/layout/Header";
import type { Category, Profile } from "@/types/database";

export default async function MyListPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Load the user's profile and categories in parallel
  const [profileResult, categoriesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, avatar_url, currency, created_at")
      .eq("id", user.id)
      .maybeSingle<Profile>(),
    supabase
      .from("categories")
      .select("id, user_id, name, emoji, color, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .returns<Category[]>(),
  ]);

  const profile = profileResult.data;
  const categories = categoriesResult.data ?? [];
  const loadError = profileResult.error || categoriesResult.error;

  const displayName =
    profile?.name ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Friend";

  const avatarUrl =
    profile?.avatar_url ||
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined) ||
    null;

  return (
    <div className="space-y-6">
      {/* Orange-to-red gradient header with "My wishlist", greeting, and avatar */}
      <Header
        name={displayName}
        email={user.email ?? ""}
        avatarUrl={avatarUrl}
      />

      {/* Page body */}
      <div className="space-y-6 px-4 md:px-0">
        {loadError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            We couldn&apos;t load your wishlist data. Please refresh or check
            that <code className="font-mono">supabase/schema.sql</code> has been
            run.
          </div>
        )}

        {/* Colored category pills */}
        {categories.length > 0 && (
          <section aria-label="Categories">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-background">
                All wishes
              </span>
              {categories.map((category) => (
                <span
                  key={category.id}
                  style={{
                    backgroundColor: `${category.color}22`,
                    borderColor: `${category.color}55`,
                    color: category.color,
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium"
                >
                  <span>{category.emoji}</span>
                  <span>{category.name}</span>
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Empty state card (wishes grid will be built in the next phase) */}
        <section className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-2xl tracking-wide text-white sm:text-3xl">
            YOUR WISHLIST IS EMPTY
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            Save gift ideas, gadgets, books, or dream purchases with photos,
            prices in ₹, and priority levels.
          </p>
          <Link
            href="/add"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Add your first wish</span>
          </Link>
        </section>
      </div>
    </div>
  );
}

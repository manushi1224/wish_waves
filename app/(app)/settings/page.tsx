import { redirect } from "next/navigation";
import { Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function SettingsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, avatar_url, currency, created_at")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  const displayName =
    profile?.name ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Friend";

  return (
    <div className="space-y-6 px-4 py-6 md:px-0 md:py-0">
      <div>
        <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">
          SETTINGS
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage your profile, currency preference, and custom categories.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Settings className="h-6 w-6" />
          </div>
          <div className="space-y-3">
            <div>
              <h2 className="font-display text-xl tracking-wide text-white">
                ACCOUNT OVERVIEW
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Profile editing and custom category management will be added
                here next.
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-3 pt-2 text-sm sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-background p-3.5">
                <dt className="text-xs text-zinc-400">Display name</dt>
                <dd className="mt-1 font-medium text-white">{displayName}</dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-3.5">
                <dt className="text-xs text-zinc-400">Email</dt>
                <dd className="mt-1 truncate font-medium text-white">
                  {user.email}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-background p-3.5">
                <dt className="text-xs text-zinc-400">Default currency</dt>
                <dd className="mt-1 font-medium text-accent">
                  {profile?.currency ?? "INR"} (₹)
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

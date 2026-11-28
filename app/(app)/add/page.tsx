import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WishForm from "@/components/wishes/WishForm";
import type { Category, Profile } from "@/types/database";

export default async function AddWishPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Load the user's preferred currency and categories in parallel
  const [profileResult, categoriesResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("currency")
      .eq("id", user.id)
      .maybeSingle<Pick<Profile, "currency">>(),
    supabase
      .from("categories")
      .select("id, user_id, name, emoji, color, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .returns<Category[]>(),
  ]);

  const categories = categoriesResult.data ?? [];
  const defaultCurrency = profileResult.data?.currency || "INR";
  const loadError = categoriesResult.error
    ? "We couldn't load your categories, but you can still add a wish without one."
    : null;

  return (
    <WishForm
      mode="create"
      categories={categories}
      defaultCurrency={defaultCurrency}
      loadError={loadError}
    />
  );
}

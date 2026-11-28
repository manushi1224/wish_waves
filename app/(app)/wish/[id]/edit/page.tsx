import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import WishForm from "@/components/wishes/WishForm";
import { isValidUuid } from "@/lib/validations/wish";
import type { Category, Profile, Wish } from "@/types/database";

interface EditWishPageProps {
  params: {
    id: string;
  };
}

export default async function EditWishPage({ params }: EditWishPageProps) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Guard against malformed IDs before querying Postgres
  if (!isValidUuid(params.id)) {
    return (
      <WishNotFoundState message="That link doesn't point to a valid wish." />
    );
  }

  // Fetch the wish, categories, and profile currency in parallel
  const [wishResult, categoriesResult, profileResult] = await Promise.all([
    supabase
      .from("wishes")
      .select(
        "id, user_id, name, description, link, price, currency, image_url, category_id, priority, status, created_at"
      )
      .eq("id", params.id)
      .eq("user_id", user.id)
      .maybeSingle<Wish>(),
    supabase
      .from("categories")
      .select("id, user_id, name, emoji, color, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .returns<Category[]>(),
    supabase
      .from("profiles")
      .select("currency")
      .eq("id", user.id)
      .maybeSingle<Pick<Profile, "currency">>(),
  ]);

  if (wishResult.error) {
    return (
      <WishNotFoundState message="We couldn't load this wish right now. Please try again." />
    );
  }

  if (!wishResult.data) {
    return (
      <WishNotFoundState message="This wish may have been deleted or doesn't belong to your account." />
    );
  }

  const normalizedWish: Wish = {
    ...wishResult.data,
    // Postgres numeric columns can arrive as strings; ensure price is a number or null
    price:
      wishResult.data.price !== null ? Number(wishResult.data.price) : null,
  };

  const categories = categoriesResult.data ?? [];
  const defaultCurrency = profileResult.data?.currency || "INR";
  const loadError = categoriesResult.error
    ? "We couldn't load your categories right now."
    : null;

  return (
    <WishForm
      mode="edit"
      categories={categories}
      defaultCurrency={defaultCurrency}
      initialWish={normalizedWish}
      loadError={loadError}
    />
  );
}

function WishNotFoundState({ message }: { message: string }) {
  return (
    <div className="px-4 py-8 md:px-0">
      <section className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-border bg-card px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-3xl tracking-wide text-white">
          WISH NOT FOUND
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{message}</p>
        <Link
          href="/list"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My List</span>
        </Link>
      </section>
    </div>
  );
}

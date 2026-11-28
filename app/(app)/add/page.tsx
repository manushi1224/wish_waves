import Link from "next/link";
import { PlusCircle, ArrowLeft } from "lucide-react";

export default function AddWishPage() {
  return (
    <div className="space-y-6 px-4 py-6 md:px-0 md:py-0">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">
            ADD A WISH
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Save a new item with photo, price in ₹, category, and priority.
          </p>
        </div>
        <Link
          href="/list"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-card-hover hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to list</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <PlusCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl tracking-wide text-white">
              COMING IN PHASE 4
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Here you&apos;ll be able to add a wish name, description, product
              link, price (INR ₹), photo upload to Supabase Storage, category
              pill, and priority level (🔥 Need it badly → 🌈 Dream big).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

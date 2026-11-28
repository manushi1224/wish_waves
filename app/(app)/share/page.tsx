import { Share2 } from "lucide-react";

export default function SharePage() {
  return (
    <div className="space-y-6 px-4 py-6 md:px-0 md:py-0">
      <div>
        <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">
          SHARE WISHLIST
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Create a public link so friends and family can browse your wishes.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Share2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl tracking-wide text-white">
              PUBLIC SHARING COMING SOON
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Here you&apos;ll generate shareable links, choose which categories
              to include, optionally hide prices, and let friends leave comments
              without needing an account.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

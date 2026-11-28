"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  CheckCircle2,
  Heart,
  Plus,
  Search,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { deleteWish, toggleWishStatus } from "@/app/(app)/list/actions";
import DeleteWishModal from "@/components/wishes/DeleteWishModal";
import WishCard from "@/components/wishes/WishCard";
import {
  PRIORITY_CONFIG,
  formatTotalBudget,
  type SortOption,
  type WishWithCategory,
} from "@/lib/wishes";
import type { Category, WishStatus } from "@/types/database";

interface WishListClientProps {
  initialWishes: WishWithCategory[];
  categories: Category[];
  currency: string;
  loadError: string | null;
}

export default function WishListClient({
  initialWishes,
  categories,
  currency,
  loadError,
}: WishListClientProps) {
  // Keep a local copy so status updates and deletes feel instant
  const [wishes, setWishes] = useState<WishWithCategory[]>(initialWishes);
  const [activeStatus, setActiveStatus] = useState<WishStatus>("wanted");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortOption>("priority");

  const [busyWishId, setBusyWishId] = useState<string | null>(null);
  const [wishToDelete, setWishToDelete] = useState<WishWithCategory | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync local list if server refreshes props
  useEffect(() => {
    setWishes(initialWishes);
  }, [initialWishes]);

  // Auto-dismiss brief success toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Counts for the Wanted / Got it toggle tabs
  const wantedCount = useMemo(
    () => wishes.filter((w) => w.status === "wanted").length,
    [wishes]
  );
  const gotCount = useMemo(
    () => wishes.filter((w) => w.status === "got").length,
    [wishes]
  );

  // Filter and sort wishes based on active tab, category chip, search query, and sort order
  const visibleWishes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = wishes.filter((wish) => {
      if (wish.status !== activeStatus) return false;

      if (
        selectedCategoryId !== "all" &&
        wish.category_id !== selectedCategoryId
      ) {
        return false;
      }

      if (normalizedQuery) {
        const nameMatch = wish.name.toLowerCase().includes(normalizedQuery);
        const descMatch = (wish.description ?? "")
          .toLowerCase()
          .includes(normalizedQuery);
        const categoryMatch = (wish.category?.name ?? "")
          .toLowerCase()
          .includes(normalizedQuery);

        if (!nameMatch && !descMatch && !categoryMatch) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "priority") {
        const rankDiff =
          PRIORITY_CONFIG[a.priority].rank - PRIORITY_CONFIG[b.priority].rank;
        if (rankDiff !== 0) return rankDiff;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }

      if (sortBy === "price_asc") {
        // Put wishes without a price at the end
        const priceA = a.price === null ? Number.POSITIVE_INFINITY : Number(a.price);
        const priceB = b.price === null ? Number.POSITIVE_INFINITY : Number(b.price);
        return priceA - priceB;
      }

      if (sortBy === "price_desc") {
        // Put wishes without a price at the end
        const priceA = a.price === null ? Number.NEGATIVE_INFINITY : Number(a.price);
        const priceB = b.price === null ? Number.NEGATIVE_INFINITY : Number(b.price);
        return priceB - priceA;
      }

      // "newest"
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [wishes, activeStatus, selectedCategoryId, searchQuery, sortBy]);

  // Budget summary for the currently visible wishes
  const totalAmount = useMemo(() => {
    return visibleWishes.reduce((sum, wish) => {
      return sum + (wish.price !== null ? Number(wish.price) : 0);
    }, 0);
  }, [visibleWishes]);

  const unpricedCount = useMemo(
    () => visibleWishes.filter((w) => w.price === null).length,
    [visibleWishes]
  );

  const hasActiveFilters =
    selectedCategoryId !== "all" || searchQuery.trim().length > 0;

  async function handleToggleStatus(wish: WishWithCategory) {
    const nextStatus: WishStatus = wish.status === "got" ? "wanted" : "got";
    setActionError(null);
    setBusyWishId(wish.id);

    // Optimistic update
    const previousWishes = wishes;
    setWishes((current) =>
      current.map((item) =>
        item.id === wish.id ? { ...item, status: nextStatus } : item
      )
    );

    const result = await toggleWishStatus(wish.id, nextStatus);
    setBusyWishId(null);

    if (result.error) {
      // Roll back if the database update failed
      setWishes(previousWishes);
      setActionError(result.error);
      return;
    }

    setToastMessage(
      nextStatus === "got"
        ? `Marked "${wish.name}" as Got it!`
        : `Moved "${wish.name}" back to Wanted.`
    );
  }

  async function handleConfirmDelete() {
    if (!wishToDelete) return;

    const targetWish = wishToDelete;
    setActionError(null);
    setIsDeleting(true);

    const result = await deleteWish(targetWish.id);
    setIsDeleting(false);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    setWishes((current) => current.filter((item) => item.id !== targetWish.id));
    setWishToDelete(null);
    setToastMessage(`Deleted "${targetWish.name}".`);
  }

  function clearFilters() {
    setSelectedCategoryId("all");
    setSearchQuery("");
  }

  const wishWord = visibleWishes.length === 1 ? "wish" : "wishes";

  return (
    <div className="space-y-5 px-4 md:px-0">
      {/* Error banner (server load error or action error) */}
      {(loadError || actionError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <span>{actionError ?? loadError}</span>
          {actionError && (
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
              className="rounded-lg p-1 text-red-300 transition hover:bg-red-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Brief success toast */}
      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toastMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top Row: Budget Summary + "Wanted" / "Got it" Tab Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Budget Summary */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white sm:text-base">
              Total:{" "}
              <span className="text-accent">
                {formatTotalBudget(totalAmount, currency)}
              </span>{" "}
              for {visibleWishes.length} {wishWord}
            </p>
            {unpricedCount > 0 && (
              <p className="text-xs text-zinc-400">
                {unpricedCount}{" "}
                {unpricedCount === 1 ? "wish has" : "wishes have"} no price set
              </p>
            )}
          </div>
        </div>

        {/* Status Tab Toggle ("Wanted" vs "Got it") */}
        <div
          role="tablist"
          aria-label="Wish status filter"
          className="grid grid-cols-2 rounded-xl border border-border bg-card p-1 sm:inline-flex"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeStatus === "wanted"}
            onClick={() => setActiveStatus("wanted")}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeStatus === "wanted"
                ? "bg-accent text-accent-foreground shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Wanted</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                activeStatus === "wanted"
                  ? "bg-black/15 text-accent-foreground"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {wantedCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeStatus === "got"}
            onClick={() => setActiveStatus("got")}
            className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeStatus === "got"
                ? "bg-accent text-accent-foreground shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Got it</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                activeStatus === "got"
                  ? "bg-black/15 text-accent-foreground"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {gotCount}
            </span>
          </button>
        </div>
      </div>

      {/* Horizontally Scrollable Category Filter Chips ("All" first, active is yellow) */}
      <section aria-label="Filter by category">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          <button
            type="button"
            onClick={() => setSelectedCategoryId("all")}
            aria-pressed={selectedCategoryId === "all"}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              selectedCategoryId === "all"
                ? "bg-accent text-accent-foreground shadow-sm"
                : "border border-border bg-card text-zinc-300 hover:bg-card-hover hover:text-white"
            }`}
          >
            All
          </button>

          {categories.map((category) => {
            const isActive = selectedCategoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategoryId(category.id)}
                aria-pressed={isActive}
                style={
                  isActive
                    ? undefined
                    : {
                        borderColor: `${category.color}40`,
                      }
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  isActive
                    ? "border-accent bg-accent font-semibold text-accent-foreground shadow-sm"
                    : "bg-card text-zinc-200 hover:bg-card-hover hover:text-white"
                }`}
              >
                <span aria-hidden="true">{category.emoji}</span>
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search Box + Sort Dropdown */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wishes by name, note, or category..."
            aria-label="Search wishes"
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-zinc-500 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 transition hover:bg-card-hover hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div className="relative shrink-0 sm:w-52">
          <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort wishes"
            className="w-full appearance-none rounded-xl border border-border bg-card py-2.5 pl-10 pr-8 text-sm font-medium text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option value="priority">Sort: Priority</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
      </div>

      {/* Wishes List / Grid OR Contextual Empty State */}
      {visibleWishes.length > 0 ? (
        <section
          aria-label={
            activeStatus === "wanted" ? "Wanted wishes" : "Fulfilled wishes"
          }
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
        >
          {visibleWishes.map((wish) => (
            <WishCard
              key={wish.id}
              wish={wish}
              isBusy={busyWishId === wish.id}
              onToggleStatus={handleToggleStatus}
              onRequestDelete={setWishToDelete}
            />
          ))}
        </section>
      ) : hasActiveFilters ? (
        // Empty state: active search or category filter returned no matches
        <section className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-300">
            <Search className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-2xl tracking-wide text-white">
            NO MATCHING WISHES
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            We couldn&apos;t find any{" "}
            {activeStatus === "got" ? "fulfilled " : ""}wishes matching your
            current filter or search.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-card-hover"
          >
            Clear filters
          </button>
        </section>
      ) : activeStatus === "got" ? (
        // Empty state: no fulfilled wishes yet
        <section className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-2xl tracking-wide text-white sm:text-3xl">
            NO FULFILLED WISHES YET
          </h2>
          <p className="mt-2 max-w-md text-sm text-zinc-400">
            When you buy or receive something from your wishlist, mark it as
            &quot;Got it&quot; from the card menu and it will show up here.
          </p>
          <button
            type="button"
            onClick={() => setActiveStatus("wanted")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-hover"
          >
            Back to Wanted
          </button>
        </section>
      ) : (
        // Empty state: brand-new user with zero wanted wishes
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
      )}

      {/* Delete confirmation dialog */}
      <DeleteWishModal
        wish={wishToDelete}
        isDeleting={isDeleting}
        onCancel={() => setWishToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

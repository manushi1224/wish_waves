"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { createWish, updateWish } from "@/app/(app)/wish/actions";
import PriorityPicker from "@/components/wishes/PriorityPicker";
import { getSafeExternalUrl } from "@/lib/wishes";
import {
  DEFAULT_WISH_PRIORITY,
  SUPPORTED_CURRENCIES,
  getCurrencySymbol,
  wishFormSchema,
  type WishFormValues,
} from "@/lib/validations/wish";
import type { Category, Wish } from "@/types/database";

interface WishFormProps {
  mode: "create" | "edit";
  categories: Category[];
  defaultCurrency?: string;
  initialWish?: Wish;
  loadError?: string | null;
}

export default function WishForm({
  mode,
  categories,
  defaultCurrency = "INR",
  initialWish,
  loadError = null,
}: WishFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);

  const isEdit = mode === "edit";
  const initialCurrency = (
    initialWish?.currency ||
    defaultCurrency ||
    "INR"
  ).toUpperCase();

  // Include a custom currency option if an existing wish uses one outside the preset list
  const currencyOptions = SUPPORTED_CURRENCIES.some(
    (c) => c.code === initialCurrency
  )
    ? SUPPORTED_CURRENCIES
    : [
        {
          code: initialCurrency,
          symbol: initialCurrency,
          label: initialCurrency,
        },
        ...SUPPORTED_CURRENCIES,
      ];

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WishFormValues>({
    resolver: zodResolver(wishFormSchema),
    defaultValues: {
      name: initialWish?.name ?? "",
      description: initialWish?.description ?? "",
      link: initialWish?.link ?? "",
      price:
        initialWish?.price !== null && initialWish?.price !== undefined
          ? String(initialWish.price)
          : "",
      currency: initialCurrency,
      category_id: initialWish?.category_id ?? "",
      priority: initialWish?.priority ?? DEFAULT_WISH_PRIORITY,
    },
  });

  // Watch live field values for the "Open link" preview button and currency symbol
  const linkValue = watch("link") ?? "";
  const currencyValue = watch("currency") || "INR";
  const descriptionValue = watch("description") ?? "";

  const hasLinkText = linkValue.trim().length > 0;
  const safePreviewUrl = getSafeExternalUrl(linkValue);
  const currencySymbol = getCurrencySymbol(currencyValue);
  const showExistingPhoto = Boolean(initialWish?.image_url && !previewFailed);

  async function onSubmit(values: WishFormValues) {
    setSubmitError(null);

    const result =
      isEdit && initialWish
        ? await updateWish(initialWish.id, values)
        : await createWish(values);

    if (result.error) {
      setSubmitError(result.error);
      toast.error(result.error);
      return;
    }

    toast.success(
      isEdit ? "Wish updated successfully!" : "Wish added to your list!"
    );
    router.push("/list");
    router.refresh();
  }

  return (
    <div className="min-h-[calc(100vh-7rem)] w-full md:min-h-0 md:py-2">
      {/* Full-screen on mobile; centered dark card on desktop */}
      <div className="mx-auto w-full md:max-w-2xl md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card md:shadow-2xl">
        {/* Warm orange-to-red gradient header */}
        <header className="relative overflow-hidden bg-header-gradient px-4 pb-6 pt-5 sm:px-6 md:px-8 md:py-6">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link
                href="/list"
                className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition hover:bg-black/40 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to list</span>
              </Link>

              <h1 className="font-display text-3xl tracking-wide text-white sm:text-4xl">
                {isEdit ? "EDIT WISH" : "ADD A WISH"}
              </h1>
              <p className="mt-1 text-sm text-orange-100/85">
                {isEdit
                  ? "Update the details, price, or priority of your wish."
                  : "Save something you love with its price, link, and priority."}
              </p>
            </div>

            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/20 text-accent backdrop-blur-sm sm:flex">
              <Sparkles className="h-6 w-6" />
            </div>
          </div>
        </header>

        {/* Form body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-6 px-4 py-6 sm:px-6 md:px-8 md:py-7"
        >
          {/* Load or submit error banner */}
          {(loadError || submitError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{submitError ?? loadError}</span>
            </div>
          )}

          {/* 1. Wish Name (required) */}
          <div className="space-y-1.5">
            <label
              htmlFor="wish-name"
              className="block text-sm font-medium text-zinc-200"
            >
              Wish name <span className="text-red-400">*</span>
            </label>
            <input
              id="wish-name"
              type="text"
              autoComplete="off"
              disabled={isSubmitting}
              placeholder="e.g. Sony WH-1000XM5 Headphones"
              aria-invalid={Boolean(errors.name)}
              {...register("name")}
              className={`w-full rounded-xl border bg-background/80 px-4 py-3 text-sm text-white placeholder:text-zinc-500 transition focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.name
                  ? "border-red-500/70 focus:border-red-400 focus:ring-red-400"
                  : "border-border focus:border-accent focus:ring-accent"
              }`}
            />
            {errors.name && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* 2. Priority Picker (5 selectable cards/chips) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="block text-sm font-medium text-zinc-200">
                How badly do you want it?
              </span>
              <span className="text-xs text-zinc-400">Pick one</span>
            </div>
            <Controller
              name="priority"
              control={control}
              render={({ field }) => (
                <PriorityPicker
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  error={errors.priority?.message}
                />
              )}
            />
          </div>

          {/* 3. Description (optional) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="wish-description"
                className="block text-sm font-medium text-zinc-200"
              >
                Description{" "}
                <span className="font-normal text-zinc-500">(optional)</span>
              </label>
              <span className="text-xs text-zinc-500">
                {descriptionValue.length}/500
              </span>
            </div>
            <textarea
              id="wish-description"
              rows={3}
              disabled={isSubmitting}
              placeholder="Color, size, edition, or a note for friends..."
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
              className={`w-full resize-none rounded-xl border bg-background/80 px-4 py-3 text-sm text-white placeholder:text-zinc-500 transition focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                errors.description
                  ? "border-red-500/70 focus:border-red-400 focus:ring-red-400"
                  : "border-border focus:border-accent focus:ring-accent"
              }`}
            />
            {errors.description && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* 4. Product Link (optional URL with link icon + "Open link" preview button) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="wish-link"
                className="block text-sm font-medium text-zinc-200"
              >
                Product link{" "}
                <span className="font-normal text-zinc-500">(optional)</span>
              </label>

              {hasLinkText &&
                (safePreviewUrl ? (
                  <a
                    href={safePreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent transition hover:bg-accent/20"
                  >
                    <span>Open link</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span
                    title="Start your link with http:// or https:// to preview"
                    className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-border bg-background/60 px-2.5 py-1 text-xs font-medium text-zinc-500"
                  >
                    <span>Open link</span>
                    <ExternalLink className="h-3 w-3" />
                  </span>
                ))}
            </div>

            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="wish-link"
                type="url"
                inputMode="url"
                disabled={isSubmitting}
                placeholder="https://www.amazon.in/..."
                aria-invalid={Boolean(errors.link)}
                {...register("link")}
                className={`w-full rounded-xl border bg-background/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 transition focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                  errors.link
                    ? "border-red-500/70 focus:border-red-400 focus:ring-red-400"
                    : "border-border focus:border-accent focus:ring-accent"
                }`}
              />
            </div>
            {errors.link && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {errors.link.message}
              </p>
            )}
          </div>

          {/* 5. Price + Currency Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_10.5rem]">
            <div className="space-y-1.5">
              <label
                htmlFor="wish-price"
                className="block text-sm font-medium text-zinc-200"
              >
                Price{" "}
                <span className="font-normal text-zinc-500">(optional)</span>
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-zinc-400"
                >
                  {currencySymbol}
                </span>
                <input
                  id="wish-price"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0"
                  disabled={isSubmitting}
                  placeholder="0"
                  aria-invalid={Boolean(errors.price)}
                  {...register("price")}
                  className={`w-full rounded-xl border bg-background/80 py-3 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 transition focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                    errors.price
                      ? "border-red-500/70 focus:border-red-400 focus:ring-red-400"
                      : "border-border focus:border-accent focus:ring-accent"
                  }`}
                />
              </div>
              {errors.price && (
                <p role="alert" className="text-xs font-medium text-red-400">
                  {errors.price.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="wish-currency"
                className="block text-sm font-medium text-zinc-200"
              >
                Currency
              </label>
              <div className="relative">
                <select
                  id="wish-currency"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.currency)}
                  {...register("currency")}
                  className="w-full appearance-none rounded-xl border border-border bg-background/80 py-3 pl-3.5 pr-9 text-sm font-medium text-white transition focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {currencyOptions.map((item) => (
                    <option
                      key={item.code}
                      value={item.code}
                      className="bg-card text-white"
                    >
                      {item.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              </div>
              {errors.currency && (
                <p role="alert" className="text-xs font-medium text-red-400">
                  {errors.currency.message}
                </p>
              )}
            </div>
          </div>

          {/* 6. Category Dropdown */}
          <div className="space-y-1.5">
            <label
              htmlFor="wish-category"
              className="block text-sm font-medium text-zinc-200"
            >
              Category{" "}
              <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <div className="relative">
              <select
                id="wish-category"
                disabled={isSubmitting}
                {...register("category_id")}
                className="w-full appearance-none rounded-xl border border-border bg-background/80 py-3 pl-4 pr-10 text-sm text-white transition focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="" className="bg-card text-zinc-300">
                  No category (General)
                </option>
                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                    className="bg-card text-white"
                  >
                    {category.emoji} {category.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>

          {/* 7. Photo Placeholder (will connect to Supabase Storage in Phase 6) */}
          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-zinc-200">
              Photo{" "}
              <span className="font-normal text-zinc-500">(coming soon)</span>
            </span>

            <div className="flex items-center gap-4 rounded-2xl border border-dashed border-border bg-background/50 p-4">
              {showExistingPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={initialWish!.image_url!}
                  alt={initialWish!.name}
                  referrerPolicy="no-referrer"
                  onError={() => setPreviewFailed(true)}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-border"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-zinc-800/80 text-zinc-400">
                  <ImagePlus className="h-6 w-6" />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-200">
                  {showExistingPhoto
                    ? "Current photo will be kept"
                    : "Photo upload is coming in the next phase"}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {showExistingPhoto
                    ? "You'll be able to replace or upload new photos via Supabase Storage in Phase 6."
                    : "Soon you'll be able to upload a photo directly from your phone or computer."}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/list"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-background/70 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-card-hover hover:text-white"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-sm transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isEdit ? "Saving changes..." : "Adding wish..."}</span>
                </>
              ) : (
                <span>{isEdit ? "Save changes" : "Save wish"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

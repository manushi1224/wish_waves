import { z } from "zod";
import type { WishPriority } from "@/types/database";

// All 5 priority levels in display order (matching the Postgres enum)
export const WISH_PRIORITIES = [
  "need_it_badly",
  "want_so_bad",
  "would_be_nice",
  "just_a_wish",
  "dream_big",
] as const satisfies readonly WishPriority[];

// Default priority when creating a new wish
export const DEFAULT_WISH_PRIORITY: WishPriority = "would_be_nice";

// Supported currency options for the currency dropdown (INR is the default)
export const SUPPORTED_CURRENCIES = [
  { code: "INR", symbol: "₹", label: "INR (₹)" },
  { code: "USD", symbol: "$", label: "USD ($)" },
  { code: "EUR", symbol: "€", label: "EUR (€)" },
  { code: "GBP", symbol: "£", label: "GBP (£)" },
  { code: "AED", symbol: "د.إ", label: "AED (د.إ)" },
  { code: "SGD", symbol: "S$", label: "SGD (S$)" },
  { code: "AUD", symbol: "A$", label: "AUD (A$)" },
  { code: "CAD", symbol: "C$", label: "CAD (C$)" },
  { code: "JPY", symbol: "¥", label: "JPY (¥)" },
] as const;

/**
 * Returns the currency symbol for a given ISO code (defaults to ₹).
 */
export function getCurrencySymbol(code: string): string {
  const match = SUPPORTED_CURRENCIES.find(
    (item) => item.code === code.toUpperCase()
  );
  return match?.symbol ?? code.toUpperCase();
}

/**
 * Zod validation schema shared by the client form and Server Actions.
 * Keeping form inputs as strings (like `price`) avoids empty-input -> 0 bugs.
 */
export const wishFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter a name for your wish.")
    .max(120, "Wish name must be 120 characters or less."),

  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or less."),

  link: z
    .string()
    .trim()
    .refine(
      (value) => {
        if (!value) return true;
        if (!/^https?:\/\//i.test(value)) return false;
        try {
          const parsed = new URL(value);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      {
        message: "Please enter a valid URL starting with http:// or https://",
      }
    ),

  price: z
    .string()
    .trim()
    .refine(
      (value) => {
        if (!value) return true;
        const numeric = Number(value);
        return Number.isFinite(numeric) && numeric >= 0 && numeric <= 9999999999;
      },
      {
        message: "Please enter a valid price (0 or higher).",
      }
    ),

  currency: z
    .string()
    .trim()
    .length(3, "Please pick a valid currency."),

  image_url: z
    .string()
    .trim()
    .max(2048, "Image link is too long.")
    .refine(
      (value) => {
        if (!value) return true;
        if (!/^https?:\/\//i.test(value)) return false;
        try {
          const parsed = new URL(value);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      {
        message: "Please enter a valid image URL starting with http:// or https://",
      }
    ),

  category_id: z.string(),

  priority: z.enum(WISH_PRIORITIES, {
    message: "Please choose a priority level.",
  }),
});

export type WishFormValues = z.infer<typeof wishFormSchema>;

/**
 * Converts validated form values into the exact shape Postgres expects.
 */
export function toWishDbPayload(values: WishFormValues) {
  const numericPrice =
    values.price.trim() === ""
      ? null
      : Math.round(Number(values.price) * 100) / 100;

  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    link: values.link.trim() || null,
    price: numericPrice,
    currency: values.currency.trim().toUpperCase() || "INR",
    image_url: values.image_url.trim() || null,
    category_id: values.category_id.trim() || null,
    priority: values.priority,
  };
}

/**
 * Checks whether a route param looks like a standard UUID before querying Postgres.
 */
export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

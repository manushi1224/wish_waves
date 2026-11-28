"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  isValidUuid,
  toWishDbPayload,
  wishFormSchema,
  type WishFormValues,
} from "@/lib/validations/wish";

interface SaveWishResult {
  error: string | null;
  wishId?: string;
}

/**
 * Creates a new wish owned by the currently logged-in user.
 * Supabase RLS also enforces that users can only insert rows for themselves.
 */
export async function createWish(
  rawValues: WishFormValues
): Promise<SaveWishResult> {
  const parsed = wishFormSchema.safeParse(rawValues);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      error: firstIssue?.message ?? "Please check your inputs and try again.",
    };
  }

  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Please log in again to add a wish." };
  }

  const payload = toWishDbPayload(parsed.data);

  const { data, error } = await supabase
    .from("wishes")
    .insert({
      user_id: user.id,
      status: "wanted",
      ...payload,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "Could not save your wish right now. Please try again." };
  }

  revalidatePath("/list");
  return { error: null, wishId: data.id };
}

/**
 * Updates an existing wish belonging to the currently logged-in user.
 * Preserves existing fields like `status` and `image_url`.
 */
export async function updateWish(
  wishId: string,
  rawValues: WishFormValues
): Promise<SaveWishResult> {
  if (!isValidUuid(wishId)) {
    return { error: "Invalid wish ID." };
  }

  const parsed = wishFormSchema.safeParse(rawValues);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      error: firstIssue?.message ?? "Please check your inputs and try again.",
    };
  }

  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Please log in again to update this wish." };
  }

  const payload = toWishDbPayload(parsed.data);

  const { data, error } = await supabase
    .from("wishes")
    .update(payload)
    .eq("id", wishId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: "Could not update your wish right now. Please try again." };
  }

  if (!data) {
    return {
      error: "We couldn't find this wish or you don't have permission to edit it.",
    };
  }

  revalidatePath("/list");
  revalidatePath(`/wish/${wishId}/edit`);
  return { error: null, wishId: data.id };
}

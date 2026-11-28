"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { WishStatus } from "@/types/database";

interface ActionResult {
  error: string | null;
}

/**
 * Updates a wish's status between "wanted" and "got".
 * Supabase RLS also guarantees users can only modify their own wishes.
 */
export async function toggleWishStatus(
  wishId: string,
  nextStatus: WishStatus
): Promise<ActionResult> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Please log in again to update this wish." };
  }

  const { error } = await supabase
    .from("wishes")
    .update({ status: nextStatus })
    .eq("id", wishId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Could not update wish status. Please try again." };
  }

  revalidatePath("/list");
  return { error: null };
}

/**
 * Permanently deletes a wish belonging to the current user.
 */
export async function deleteWish(wishId: string): Promise<ActionResult> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Please log in again to delete this wish." };
  }

  const { error } = await supabase
    .from("wishes")
    .delete()
    .eq("id", wishId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "Could not delete this wish. Please try again." };
  }

  revalidatePath("/list");
  return { error: null };
}

"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";
import type { WishWithCategory } from "@/lib/wishes";

interface DeleteWishModalProps {
  wish: WishWithCategory | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteWishModal({
  wish,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteWishModalProps) {
  // Allow closing with Escape key when not currently deleting
  useEffect(() => {
    if (!wish) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [wish, isDeleting, onCancel]);

  if (!wish) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-wish-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-card-hover hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="delete-wish-title"
          className="mt-4 font-display text-2xl tracking-wide text-white"
        >
          DELETE THIS WISH?
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Are you sure you want to permanently remove{" "}
          <span className="font-semibold text-white">&quot;{wish.name}&quot;</span>{" "}
          from your wishlist? This action cannot be undone.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-card-hover hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete wish"}
          </button>
        </div>
      </div>
    </div>
  );
}

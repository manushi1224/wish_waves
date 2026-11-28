"use client";

import { PRIORITY_CONFIG } from "@/lib/wishes";
import { WISH_PRIORITIES } from "@/lib/validations/wish";
import type { WishPriority } from "@/types/database";

interface PriorityPickerProps {
  value: WishPriority;
  onChange: (priority: WishPriority) => void;
  disabled?: boolean;
  error?: string;
}

export default function PriorityPicker({
  value,
  onChange,
  disabled = false,
  error,
}: PriorityPickerProps) {
  return (
    <div className="space-y-2">
      <div
        role="radiogroup"
        aria-label="Wish priority"
        className="flex flex-wrap gap-2 sm:grid sm:grid-cols-5"
      >
        {WISH_PRIORITIES.map((priorityKey) => {
          const meta = PRIORITY_CONFIG[priorityKey];
          const isSelected = value === priorityKey;

          return (
            <button
              key={priorityKey}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onChange(priorityKey)}
              style={
                isSelected
                  ? {
                      borderColor: meta.color,
                      backgroundColor: `${meta.color}24`,
                      boxShadow: `0 0 0 1px ${meta.color}55`,
                    }
                  : {
                      borderColor: `${meta.color}38`,
                    }
              }
              className={`group relative flex min-w-[calc(50%-0.25rem)] flex-1 items-center gap-2 rounded-2xl border px-3 py-2.5 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-0 sm:flex-col sm:justify-center sm:px-2 sm:py-3 sm:text-center ${
                isSelected
                  ? "text-white"
                  : "bg-background/70 text-zinc-300 hover:bg-card-hover hover:text-white"
              }`}
            >
              {/* Small colored status dot in the top-right corner */}
              <span
                aria-hidden="true"
                style={{ backgroundColor: meta.color }}
                className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full transition-transform ${
                  isSelected ? "scale-125" : "opacity-55 group-hover:opacity-100"
                }`}
              />

              {/* Emoji */}
              <span
                aria-hidden="true"
                className="text-lg leading-none sm:text-2xl"
              >
                {meta.emoji}
              </span>

              {/* Label */}
              <span
                style={isSelected ? { color: meta.color } : undefined}
                className={`text-xs leading-tight sm:text-[11px] ${
                  isSelected ? "font-semibold" : "font-medium"
                }`}
              >
                {meta.label}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

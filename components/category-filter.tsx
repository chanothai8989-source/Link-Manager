"use client"

import { cn } from "@/lib/utils"
import { CATEGORIES, type CategoryValue } from "@/lib/types"

interface CategoryFilterProps {
  selected: CategoryValue
  onChange: (value: CategoryValue) => void
  counts: Record<string, number>
}

export function CategoryFilter({
  selected,
  onChange,
  counts,
}: CategoryFilterProps) {
  return (
    <nav
      className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide"
      aria-label="Category filter"
    >
      {CATEGORIES.map((cat) => {
        const count = cat.value === "all"
          ? counts.all ?? 0
          : counts[cat.value] ?? 0

        return (
          <button
            key={cat.value}
            onClick={() => onChange(cat.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
              selected === cat.value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            )}
          >
            {cat.label}
            {count > 0 && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  selected === cat.value
                    ? "text-primary-foreground/70"
                    : "text-muted-foreground/60"
                )}
              >
                {count}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

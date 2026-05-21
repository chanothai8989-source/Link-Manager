"use client"

import { Link2, FolderOpen, Clock } from "lucide-react"

interface StatsBarProps {
  totalLinks: number
  totalCategories: number
  latestDate: string | null
}

export function StatsBar({
  totalLinks,
  totalCategories,
  latestDate,
}: StatsBarProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
          <Link2 className="size-4 text-muted-foreground" />
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground leading-none">
            {totalLinks}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Total Links</p>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
          <FolderOpen className="size-4 text-muted-foreground" />
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-foreground leading-none">
            {totalCategories}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Categories</p>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
          <Clock className="size-4 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground leading-none truncate">
            {latestDate ?? "-"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Last Added</p>
        </div>
      </div>
    </div>
  )
}

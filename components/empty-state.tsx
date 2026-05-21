"use client"

import { Link2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  hasFilter: boolean
  onAddClick: () => void
}

export function EmptyState({ hasFilter, onAddClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-secondary">
        <Link2 className="size-7 text-muted-foreground" />
      </div>
      {hasFilter ? (
        <>
          <div>
            <h3 className="text-base font-medium text-foreground">
              No links found
            </h3>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
              Try adjusting your search or filter to find what you are looking
              for.
            </p>
          </div>
        </>
      ) : (
        <>
          <div>
            <h3 className="text-base font-medium text-foreground">
              No links yet
            </h3>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
              Start by adding your first link or file to your collection.
            </p>
          </div>
          <Button onClick={onAddClick} className="gap-2 mt-2">
            <Plus className="size-4" />
            Add your first link
          </Button>
        </>
      )}
    </div>
  )
}

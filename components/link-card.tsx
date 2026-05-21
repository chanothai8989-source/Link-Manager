"use client"

import { useState } from "react"
import {
  ExternalLink,
  Trash2,
  Globe,
  MoreHorizontal,
  Copy,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type LinkItem, CATEGORIES } from "@/lib/types"
import { toast } from "sonner"

interface LinkCardProps {
  link: LinkItem
  onDelete: (id: string) => void
}

export function LinkCard({ link, onDelete }: LinkCardProps) {
  const [faviconFailed, setFaviconFailed] = useState(false)
  const categoryLabel =
    CATEGORIES.find((c) => c.value === link.category)?.label ?? link.category

  function getDomain(url: string) {
    try {
      return new URL(url).hostname.replace("www.", "")
    } catch {
      return url
    }
  }

  function handleCopyUrl() {
    navigator.clipboard.writeText(link.url)
    toast.success("URL copied to clipboard")
  }

  return (
    <article className="group relative flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-foreground/10">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
            {link.favicon && !faviconFailed ? (
              <img
                src={link.favicon}
                alt=""
                className="size-5 rounded-sm"
                referrerPolicy="no-referrer"
                onError={() => setFaviconFailed(true)}
              />
            ) : (
              <Globe className="size-4 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-medium text-sm text-foreground leading-tight">
              {link.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {getDomain(link.url)}
            </p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreHorizontal className="size-4" />
              <span className="sr-only">Actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleCopyUrl}>
              <Copy className="size-4" />
              Copy URL
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4" />
                Open in new tab
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(link.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Description */}
      {link.description && (
        <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
          {link.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <Badge variant="secondary" className="text-xs font-normal">
          {categoryLabel}
        </Badge>
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Open
          <ExternalLink className="size-3" />
        </a>
      </div>
    </article>
  )
}

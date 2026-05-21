"use client"

import { Link2, Search } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Input } from "@/components/ui/input"

interface AppHeaderProps {
  searchQuery: string
  onSearchChange: (query: string) => void
}

export function AppHeader({ searchQuery, onSearchChange }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
            <Link2 className="size-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            LinkVault
          </h1>
        </div>

        <div className="hidden flex-1 max-w-md sm:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search links..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-9 pl-9 bg-secondary border-none shadow-none"
            />
          </div>
        </div>

        <ThemeToggle />
      </div>
    </header>
  )
}
